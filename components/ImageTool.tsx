"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  compressLocalImage,
  formatImageSize,
  imageExtensions,
  MAX_IMAGE_PIXELS,
  MAX_IMAGE_SIDE,
  readLocalImage,
  resizeLocalImage,
  upscaleLocalImage,
  type Dimensions,
  type ImageFormat,
} from "@/lib/image-tools";

type SourceImage = { file: File; image: HTMLImageElement; preview: string };
type Result = Dimensions & { blob: Blob; preview: string; name: string };
type UpscaleMethod = "ai" | "basic";
export type ImageToolMode = "resize" | "compress" | "upscale";

const actions = {
  resize: { label: "Resize image", progress: "Resizing image…", suffix: "resized" },
  compress: { label: "Compress image", progress: "Compressing image…", suffix: "compressed" },
  upscale: { label: "Upscale image", progress: "Upscaling image…", suffix: "upscaled" },
} as const;

const inputStyle = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const primaryStyle = "inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const targetSizes = [100, 250, 500, 1000];
const maxAiUploadBytes = 4_000_000;
const maxAiInputSide = 1440;

function Preview({ label, url, children }: { label: string; url?: string; children?: ReactNode }) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-slate-100 p-3"
        style={{ backgroundImage: "conic-gradient(#f1f5f9 25%, #e2e8f0 0 50%, #f1f5f9 0 75%, #e2e8f0 0)", backgroundSize: "20px 20px" }}>
        {url ? (
          // The preview is a local object URL, so it bypasses the site's image optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`${label} image preview`} className="h-full min-h-0 w-full object-contain" />
        ) : <span className="rounded-lg bg-white/90 px-3 py-2 text-center text-sm font-medium text-slate-600">{label} preview</span>}
      </div>
      <figcaption className="min-h-16 px-3 py-2.5 text-sm">
        <div className="font-semibold text-slate-900">{label}</div>
        <div className="mt-0.5 break-words text-slate-600">{children}</div>
      </figcaption>
    </figure>
  );
}

export default function ImageTool({ mode }: { mode: ImageToolMode }) {
  const resizing = mode === "resize";
  const compressing = mode === "compress";
  const upscaling = mode === "upscale";
  const action = actions[mode];
  const picker = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const busy = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [working, setWorking] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [source, setSource] = useState<SourceImage>();
  const [result, setResult] = useState<Result>();
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [square, setSquare] = useState(false);
  const [keepRatio, setKeepRatio] = useState(true);
  const [format, setFormat] = useState<ImageFormat>("image/jpeg");
  const [target, setTarget] = useState("250");
  const [shrink, setShrink] = useState(false);
  const [scale, setScale] = useState(2);
  const [sharpening, setSharpening] = useState(0.5);
  const [upscaleMethod, setUpscaleMethod] = useState<UpscaleMethod>("ai");
  const [faceEnhance, setFaceEnhance] = useState(false);
  const aiUpscaling = upscaling && upscaleMethod === "ai";
  const inputPreview = source?.preview;
  const outputPreview = result?.preview;

  useEffect(() => () => { if (inputPreview) URL.revokeObjectURL(inputPreview); }, [inputPreview]);
  useEffect(() => () => { if (outputPreview) URL.revokeObjectURL(outputPreview); }, [outputPreview]);

  function resetResult() {
    setError("");
    setStatus("");
    setResult(undefined);
  }

  async function loadFile(file: File) {
    if (busy.current) return;
    busy.current = true;
    setWorking(true);
    setStatus("Opening image…");
    setError("");
    try {
      const image = await readLocalImage(file);
      setSource({ file, image, preview: URL.createObjectURL(file) });
      setSquare(false);
      setKeepRatio(true);
      setWidth(String(image.naturalWidth));
      setHeight(String(image.naturalHeight));
      const preservePng = !compressing && (file.type === "image/png" || (!file.type && /\.png$/i.test(file.name)));
      setFormat(preservePng ? "image/png" : file.type === "image/webp" ? "image/webp" : "image/jpeg");
      setScale(2);
      setResult(undefined);
      setStatus("Image ready.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "This image could not be opened.");
      setStatus("");
    } finally {
      setWorking(false);
      busy.current = false;
    }
  }

  function changeDimension(dimension: "width" | "height", value: string) {
    resetResult();
    const setValue = dimension === "width" ? setWidth : setHeight;
    const setOther = dimension === "width" ? setHeight : setWidth;
    setValue(value);
    if (square) {
      setOther(value);
      return;
    }
    if (!keepRatio || !source) return;
    if (!value) {
      setOther("");
      return;
    }
    const ratio = source.image.naturalWidth / source.image.naturalHeight;
    const other = dimension === "width" ? Number(value) / ratio : Number(value) * ratio;
    if (Number.isFinite(other)) setOther(String(Math.max(1, Math.round(other))));
  }

  function changeUpscaleMethod(method: UpscaleMethod) {
    resetResult();
    setUpscaleMethod(method);
    if (method === "ai" && scale === 3) setScale(2);
  }

  async function requestAiUpscale(file: File) {
    const form = new FormData();
    form.set("image", file);
    form.set("scale", String(scale));
    form.set("faceEnhance", String(faceEnhance));
    const response = await fetch("/api/image-upscale", { method: "POST", body: form });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const message = response.status === 413
        ? "Choose an image under 4 MB for AI enhancement."
        : "AI enhancement is temporarily unavailable. Please try again.";
      throw new Error(typeof body?.error === "string" ? body.error : message);
    }

    const blob = await response.blob();
    const width = Number(response.headers.get("X-Image-Width"));
    const height = Number(response.headers.get("X-Image-Height"));
    if (blob.type !== "image/webp" || !blob.size || width !== outputWidth || height !== outputHeight) {
      throw new Error("The AI service returned an unreadable result. Please try again.");
    }
    return { blob, width, height };
  }

  async function createOutput(image: HTMLImageElement) {
    switch (mode) {
      case "resize": {
        const size = { width: Number(width), height: Number(height) };
        return { ...size, blob: await resizeLocalImage(image, size, format, square) };
      }
      case "compress": {
        const outputFormat = format === "image/webp" ? format : "image/jpeg";
        return compressLocalImage(image, outputFormat, Math.floor(Number(target) * 1000), shrink);
      }
      case "upscale":
        return aiUpscaling && source
          ? requestAiUpscale(source.file)
          : upscaleLocalImage(image, scale, sharpening, format);
    }
  }

  async function processImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!source || busy.current) return;
    busy.current = true;
    resetResult();
    setWorking(true);
    setStatus(aiUpscaling ? "AI enhancement is running. This may take a minute." : action.progress);
    try {
      const output = await createOutput(source.image);
      const stem = source.file.name.replace(/\.[^.]+$/, "") || "image";
      const extension = imageExtensions[output.blob.type as ImageFormat];
      setResult({ ...output, preview: URL.createObjectURL(output.blob), name: `${stem}-${action.suffix}.${extension}` });
      setStatus(`${output.width} × ${output.height} pixels, ${formatImageSize(output.blob.size)}. Your image is ready to download.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while processing this image.");
      setStatus("");
    } finally {
      setWorking(false);
      busy.current = false;
    }
  }

  const outputWidth = upscaling && source ? source.image.naturalWidth * scale : Number(width);
  const outputHeight = upscaling && source ? source.image.naturalHeight * scale : Number(height);
  const dimensionsTooLarge = !compressing && (
    outputWidth > MAX_IMAGE_SIDE || outputHeight > MAX_IMAGE_SIDE || outputWidth * outputHeight > MAX_IMAGE_PIXELS
  );
  const aiInputTooLarge = aiUpscaling && source && (
    source.file.size > maxAiUploadBytes || Math.max(source.image.naturalWidth, source.image.naturalHeight) > maxAiInputSide
  );

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,350px)_minmax(0,1fr)] lg:items-start">
      <form onSubmit={processImage} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div
          className={`rounded-xl border border-dashed px-3 py-5 text-center ${dragging ? "border-blue-600 bg-blue-100" : "border-blue-300 bg-blue-50/60"}`}
          onDragEnter={(event) => { event.preventDefault(); dragDepth.current++; setDragging(true); }}
          onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; }}
          onDragLeave={(event) => { event.preventDefault(); if (--dragDepth.current <= 0) { dragDepth.current = 0; setDragging(false); } }}
          onDrop={(event) => {
            event.preventDefault();
            dragDepth.current = 0;
            setDragging(false);
            const file = event.dataTransfer.files[0];
            if (file) void loadFile(file);
          }}>
          <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden
            onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void loadFile(file); }} />
          <button type="button" className={primaryStyle} onClick={() => picker.current?.click()} disabled={working}>
            {source ? "Choose another image" : "Choose image"}
          </button>
          <p className="mt-2 text-sm text-slate-600">or drag and drop a JPG, PNG or WebP</p>
          {source && <p className="mt-2 break-all text-sm font-medium text-slate-900">{source.file.name}</p>}
        </div>

        <fieldset disabled={!source || working} className="mt-5 min-w-0 space-y-4 disabled:opacity-55">
          {resizing && (
            <>
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                <label className="flex items-center gap-2 text-sm font-medium text-blue-950">
                  <input type="checkbox" className="accent-blue-700" checked={square} onChange={(event) => {
                    resetResult();
                    const enabled = event.target.checked;
                    setSquare(enabled);
                    setKeepRatio(true);
                    if (enabled) {
                      setWidth("1080");
                      setHeight("1080");
                    } else if (source) {
                      setHeight(width ? String(Math.max(1, Math.round(Number(width) * source.image.naturalHeight / source.image.naturalWidth))) : "");
                    }
                  }} />
                  Fit to square without cropping
                </label>
                <p className="mt-1 text-xs leading-5 text-blue-900">
                  {square ? "Change either side to set the square size. " : "Center the full photo in a square. "}
                  {format === "image/jpeg" ? "JPG adds white padding." : "PNG and WebP add transparent padding."}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium text-slate-700">Width (px)
                  <input className={inputStyle} type="number" min="1" max={MAX_IMAGE_SIDE} step="1" required value={width} onChange={(event) => changeDimension("width", event.target.value)} />
                </label>
                <label className="text-sm font-medium text-slate-700">Height (px)
                  <input className={inputStyle} type="number" min="1" max={MAX_IMAGE_SIDE} step="1" required value={height} onChange={(event) => changeDimension("height", event.target.value)} />
                </label>
              </div>
              <label className="flex items-start gap-2 text-sm text-slate-700">
                <input type="checkbox" disabled={square} checked={keepRatio} className="mt-1 accent-blue-700" onChange={(event) => {
                  resetResult();
                  setKeepRatio(event.target.checked);
                  if (event.target.checked && source && width) setHeight(String(Math.max(1, Math.round(Number(width) * source.image.naturalHeight / source.image.naturalWidth))));
                }} />
                Keep original proportions
              </label>
              {!keepRatio && source && Number(width) > 0 && Number(height) > 0 &&
                Math.abs(Number(width) * source.image.naturalHeight / source.image.naturalWidth - Number(height)) > 1 && (
                  <p role="status" className="text-sm text-amber-800">These dimensions will stretch the photo. Keep original proportions or fit it to a square to prevent distortion.</p>
                )}
              {dimensionsTooLarge && <p className="text-sm text-red-700">Choose dimensions up to {MAX_IMAGE_SIDE.toLocaleString("en-US")} pixels per side and {MAX_IMAGE_PIXELS.toLocaleString("en-US")} total pixels.</p>}
            </>
          )}

          {compressing && (
            <>
              <label className="block text-sm font-medium text-slate-700">Maximum file size (KB)
                <input className={inputStyle} type="number" min="1" max="50000" step="0.1" required value={target} onChange={(event) => { resetResult(); setTarget(event.target.value); }} />
              </label>
              <div className="flex flex-wrap gap-2" aria-label="Common file size limits">
                {targetSizes.map((size) => <button key={size} type="button" aria-pressed={Number(target) === size}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${Number(target) === size ? "border-blue-300 bg-blue-100 text-blue-900" : "border-slate-200 bg-white text-slate-700 hover:border-blue-400"}`}
                  onClick={() => { resetResult(); setTarget(String(size)); }}>{size.toLocaleString("en-US")} KB</button>)}
              </div>
              <label className="flex items-start gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={shrink} className="mt-1 accent-blue-700" onChange={(event) => { resetResult(); setShrink(event.target.checked); }} />
                Allow smaller dimensions if needed
              </label>
            </>
          )}

          {upscaling && (
            <>
              <label className="block text-sm font-medium text-slate-700">Enhancement
                <select className={inputStyle} value={upscaleMethod} onChange={(event) => changeUpscaleMethod(event.target.value as UpscaleMethod)}>
                  <option value="ai">AI Enhance</option>
                  <option value="basic">Basic Resize and Sharpen</option>
                </select>
              </label>
              {aiUpscaling && (
                <p className="text-xs leading-5 text-slate-600">AI Enhance sends your image to Replicate for processing. Free daily limits apply.</p>
              )}
              <label className="block text-sm font-medium text-slate-700">Enlarge by
                <select className={inputStyle} value={scale} onChange={(event) => { resetResult(); setScale(Number(event.target.value)); }}>
                  <option value="2">2×</option>
                  {!aiUpscaling && <option value="3">3×</option>}
                  <option value="4">4×</option>
                </select>
              </label>
              {source && (
                <p className="text-sm text-slate-700">Output dimensions: {outputWidth.toLocaleString("en-US")} × {outputHeight.toLocaleString("en-US")} pixels</p>
              )}
              {dimensionsTooLarge && (
                <p className="text-sm text-red-700">Choose a lower scale or a smaller source image. Output is limited to {MAX_IMAGE_SIDE.toLocaleString("en-US")} pixels per side and {MAX_IMAGE_PIXELS / 1_000_000} megapixels.</p>
              )}
              {aiUpscaling ? (
                <>
                  {aiInputTooLarge && (
                    <p className="text-sm text-red-700">AI Enhance accepts images up to 4 MB and 1,440 pixels on the longest side. Choose a smaller image or use Basic.</p>
                  )}
                  <label className="flex items-start gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={faceEnhance} className="mt-1 accent-blue-700"
                      onChange={(event) => { resetResult(); setFaceEnhance(event.target.checked); }} />
                    <span>Restore faces <span className="block text-xs text-slate-600">For portraits. This can change facial details.</span></span>
                  </label>
                </>
              ) : (
                <label className="block text-sm font-medium text-slate-700">Sharpening
                  <select className={inputStyle} value={sharpening} onChange={(event) => { resetResult(); setSharpening(Number(event.target.value)); }}>
                    <option value="0">Off</option>
                    <option value="0.25">Light</option>
                    <option value="0.5">Medium</option>
                    <option value="1">Strong</option>
                  </select>
                </label>
              )}
            </>
          )}

          {aiUpscaling ? (
            <p className="text-xs leading-5 text-slate-600">AI results download as WebP.</p>
          ) : (
            <>
              <label className="block text-sm font-medium text-slate-700">Output format
                <select className={inputStyle} value={format} onChange={(event) => { resetResult(); setFormat(event.target.value as ImageFormat); }}>
                  <option value="image/jpeg">JPG</option>
                  {!compressing && <option value="image/png">PNG</option>}
                  <option value="image/webp">WebP</option>
                </select>
              </label>
              <p className="text-xs leading-5 text-slate-600">{format === "image/jpeg" ? "JPG fills transparent areas with white." : "This format preserves transparent areas."}</p>
            </>
          )}
        </fieldset>

        <button type="submit" className={`${primaryStyle} mt-5 w-full`} disabled={!source || working || dimensionsTooLarge || !!aiInputTooLarge}>{aiUpscaling ? "Upscale with AI" : action.label}</button>
        <p role="status" className={status ? "mt-3 text-sm text-slate-700" : "sr-only"}>{status}</p>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      </form>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Preview label="Original" url={inputPreview}>
            {source && `${source.image.naturalWidth} × ${source.image.naturalHeight} px · ${formatImageSize(source.file.size)}`}
          </Preview>
          <Preview label="Result" url={outputPreview}>
            {result && `${result.width} × ${result.height} px · ${formatImageSize(result.blob.size)}`}
          </Preview>
        </div>
        {result && !working && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a href={result.preview} download={result.name} className={primaryStyle}>Download image</a>
            {compressing && source && result.blob.size < source.file.size && <p className="text-sm text-slate-700">Saved {formatImageSize(source.file.size - result.blob.size)}</p>}
            {upscaling && <a href={result.preview} target="_blank" rel="noopener" className="text-sm font-semibold text-blue-700 underline">Open full-size preview</a>}
          </div>
        )}
      </div>
    </div>
  );
}
