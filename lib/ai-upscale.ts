import "server-only";
import { setTimeout as pause } from "node:timers/promises";
import Replicate from "replicate";
import sharp from "sharp";

export type AiScale = 2 | 4;

type PreparedAiUpscale = {
  input: Buffer;
  mime: "image/jpeg" | "image/png";
  alpha: Buffer | null;
  width: number;
  height: number;
  scale: AiScale;
};

type Prediction = { id?: unknown; status?: unknown; output?: unknown };

const API = "https://api.replicate.com/v1";
const MODEL = "nightmareai/real-esrgan";
const MAX_UPLOAD_BYTES = 4_000_000;
const MAX_SOURCE_EDGE = 1_440;
const MAX_OUTPUT_PIXELS = 16_000_000;
const MAX_RESULT_BYTES = 4_000_000;
const MAX_PROVIDER_BYTES = 64_000_000;
const MAX_DATA_URL_BYTES = 256_000;
const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp"]);

export class AiUpscaleInputError extends Error {}

export class AiUpscaleProviderError extends Error {}

export async function prepareAiUpscale(file: File, scale: AiScale): Promise<PreparedAiUpscale> {
  if (scale !== 2 && scale !== 4) throw new AiUpscaleInputError("Choose 2× or 4× enlargement.");
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new AiUpscaleInputError("Choose a JPG, PNG or WebP image under 4 MB.");
  }

  try {
    const source = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: MAX_SOURCE_EDGE * MAX_SOURCE_EDGE,
    });
    const info = await source.metadata();
    if (!info.format || !ACCEPTED_FORMATS.has(info.format) || (info.pages ?? 1) > 1) {
      throw new AiUpscaleInputError("Choose a still JPG, PNG or WebP image.");
    }

    const { width, height } = info.autoOrient ?? info;
    if (!width || !height || Math.max(width, height) > MAX_SOURCE_EDGE) {
      throw new AiUpscaleInputError("Resize the original to 1,440 pixels or less on its longest side.");
    }
    if (width * height * scale * scale > MAX_OUTPUT_PIXELS) {
      throw new AiUpscaleInputError("That scale exceeds 16 megapixels. Try 2× or start with a smaller image.");
    }

    const normalized = source.clone().rotate().toColourspace("srgb").removeAlpha();
    const mime = info.format === "jpeg" ? "image/jpeg" : "image/png";
    const input = mime === "image/jpeg"
      ? await normalized.jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).toBuffer()
      : await normalized.png().toBuffer();

    // Keep the oriented source mask locally. Its transparency survives even if
    // the model only returns RGB, and the mask never leaves this server.
    const alpha = info.hasAlpha
      ? await source.clone().rotate().extractChannel("alpha").raw().toBuffer()
      : null;
    return { input, mime, alpha, width, height, scale };
  } catch (error) {
    if (error instanceof AiUpscaleInputError) throw error;
    throw new AiUpscaleInputError("This image could not be opened. Try a JPG, PNG or WebP up to 1,440 pixels per side.");
  }
}

function safeProviderUrl(value: unknown, forUpload = false): URL {
  if (typeof value !== "string") throw new AiUpscaleProviderError("AI returned an invalid file link.");
  const url = new URL(value);
  const delivery = url.hostname === "replicate.delivery" || url.hostname.endsWith(".replicate.delivery");
  const uploadedFile = forUpload && url.hostname === "api.replicate.com" && /^\/v1\/files\/[a-z0-9_-]+$/i.test(url.pathname);
  if (url.protocol !== "https:" || url.username || url.password || url.port || (!delivery && !uploadedFile)) {
    throw new AiUpscaleProviderError("AI returned an invalid file link.");
  }
  return url;
}

async function readPrediction(response: Response): Promise<Prediction> {
  if (!response.ok) throw new AiUpscaleProviderError("The AI provider is temporarily unavailable.");
  const prediction: Prediction = await response.json();
  if (!prediction || typeof prediction.status !== "string") {
    throw new AiUpscaleProviderError("The AI provider did not return a valid job.");
  }
  return prediction;
}

async function downloadResult(url: URL, signal: AbortSignal): Promise<Buffer> {
  const response = await fetch(url, { cache: "no-store", redirect: "error", signal });
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > MAX_PROVIDER_BYTES) {
    throw new AiUpscaleProviderError("The AI result could not be opened. Try a smaller image.");
  }

  const chunks: Uint8Array[] = [];
  const reader = response.body.getReader();
  let length = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > MAX_PROVIDER_BYTES) {
        await reader.cancel();
        throw new AiUpscaleProviderError("The AI result is too large. Try a smaller image.");
      }
      chunks.push(chunk.value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, length);
}

async function prepareResult(data: Buffer, input: PreparedAiUpscale) {
  const width = input.width * input.scale;
  const height = input.height * input.scale;
  const result = sharp(data, { limitInputPixels: MAX_OUTPUT_PIXELS });
  const info = await result.metadata();
  if (!info.format || !ACCEPTED_FORMATS.has(info.format) || (info.pages ?? 1) > 1 || info.width !== width || info.height !== height) {
    throw new AiUpscaleProviderError("AI returned unexpected image dimensions or format.");
  }

  let clean = result.toColourspace("srgb").removeAlpha();
  if (input.alpha) {
    const mask = await sharp(input.alpha, {
      raw: { width: input.width, height: input.height, channels: 1 },
    }).resize(width, height).toColourspace("b-w").raw().toBuffer();
    const rgb = await clean.raw().toBuffer();
    clean = sharp(rgb, {
      raw: { width, height, channels: 3 },
    }).joinChannel(mask, { raw: { width, height, channels: 1 } });
  }

  for (const quality of [92, 78, 60, 40, 25]) {
    const output = await clean.clone().webp({ quality, effort: 3 }).toBuffer({ resolveWithObject: true });
    if (output.info.format === "webp" && output.info.width === width && output.info.height === height && output.data.length < MAX_RESULT_BYTES) {
      return { bytes: new Uint8Array(output.data), width, height };
    }
  }
  throw new AiUpscaleProviderError("The result is too large to download. Try a smaller starting image.");
}

export async function runAiUpscale(
  input: PreparedAiUpscale,
  faceEnhance: boolean,
  requestSignal?: AbortSignal,
): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) throw new AiUpscaleProviderError("AI upscaling is temporarily unavailable.");

  const deadline = AbortSignal.timeout(55_000);
  const signal = requestSignal ? AbortSignal.any([deadline, requestSignal]) : deadline;
  const replicate = new Replicate({ auth: token });
  const headers = { Authorization: `Bearer ${token}` };
  let uploadedId: string | undefined;
  let pendingJob: string | undefined;

  try {
    let image: string;
    if (input.input.length <= MAX_DATA_URL_BYTES) {
      image = `data:${input.mime};base64,${input.input.toString("base64")}`;
    } else {
      const body = new Blob([new Uint8Array(input.input)], { type: input.mime });
      const file = await replicate.files.create(body, {}, { signal });
      uploadedId = file.id;
      image = safeProviderUrl(file.urls?.get, true).href;
    }

    let prediction = await readPrediction(await fetch(`${API}/models/${MODEL}/predictions`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json", Prefer: "wait=30", "Cancel-After": "42s" },
      body: JSON.stringify({ input: { image, scale: input.scale, face_enhance: faceEnhance } }),
      cache: "no-store",
      redirect: "error",
      signal,
    }));

    if (prediction.status === "starting" || prediction.status === "processing") {
      if (typeof prediction.id !== "string" || !/^[a-z0-9_-]{1,128}$/i.test(prediction.id)) {
        throw new AiUpscaleProviderError("The AI provider did not return a valid job.");
      }
      pendingJob = prediction.id;
      while (prediction.status === "starting" || prediction.status === "processing") {
        await pause(800, undefined, { signal });
        prediction = await readPrediction(await fetch(`${API}/predictions/${pendingJob}`, {
          headers, cache: "no-store", redirect: "error", signal,
        }));
      }
      pendingJob = undefined;
    }

    if (prediction.status !== "succeeded") {
      throw new AiUpscaleProviderError("AI could not finish this image. Try a smaller image or use standard enlargement.");
    }

    const output = safeProviderUrl(prediction.output);
    const data = await downloadResult(output, signal);
    return await prepareResult(data, input);
  } catch (error) {
    if (error instanceof AiUpscaleProviderError) throw error;
    if (signal.aborted) throw new AiUpscaleProviderError("AI upscaling took too long. Try a smaller image or use standard enlargement.");
    throw new AiUpscaleProviderError("AI upscaling could not complete. Please try again later.");
  } finally {
    if (pendingJob) {
      await fetch(`${API}/predictions/${pendingJob}/cancel`, {
        method: "POST", headers, redirect: "error", signal: AbortSignal.timeout(1_500),
      }).catch(() => undefined);
    }
    if (uploadedId) {
      await replicate.files.delete(uploadedId, { signal: AbortSignal.timeout(1_500) }).catch(() => undefined);
    }
  }
}
