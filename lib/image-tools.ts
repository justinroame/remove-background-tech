export type ImageFormat = "image/jpeg" | "image/png" | "image/webp";

export type Dimensions = { width: number; height: number };

type CompressedImage = Dimensions & { blob: Blob };

export const MAX_IMAGE_SIDE = 8_192;
export const MAX_IMAGE_PIXELS = 16_000_000;

export const imageExtensions: Record<ImageFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_SOURCE_BYTES = 40_000_000;
const MAX_SOURCE_PIXELS = 64_000_000;
const MIN_QUALITY = 0.12;
const MAX_QUALITY = 0.95;

const sizeFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export function formatImageSize(bytes: number): string {
  if (bytes >= 1_000_000) return `${sizeFormatter.format(bytes / 1_000_000)} MB`;
  if (bytes >= 1_000) return `${sizeFormatter.format(bytes / 1_000)} KB`;
  return `${bytes} B`;
}

function isSupportedRaster(header: Uint8Array): boolean {
  const jpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
    (byte, index) => header[index] === byte,
  );
  const webp =
    String.fromCharCode(...header.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...header.subarray(8, 12)) === "WEBP";
  return jpeg || png || webp;
}

export async function readLocalImage(file: File): Promise<HTMLImageElement> {
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Choose an image up to 40 MB.");

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!isSupportedRaster(header)) throw new Error("Choose a JPG, PNG, or WebP image.");

  const sourceUrl = URL.createObjectURL(file);
  const image = new Image();
  image.src = sourceUrl;

  try {
    await image.decode();
  } catch {
    throw new Error("This image could not be opened. Try another JPG, PNG, or WebP file.");
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }

  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("This image has no readable dimensions.");
  }

  if (image.naturalWidth * image.naturalHeight > MAX_SOURCE_PIXELS) {
    throw new Error("Choose an image up to 64 megapixels.");
  }

  return image;
}

function fitsCanvas({ width, height }: Dimensions): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width > 0 &&
    height > 0 &&
    width <= MAX_IMAGE_SIDE &&
    height <= MAX_IMAGE_SIDE &&
    width * height <= MAX_IMAGE_PIXELS
  );
}

function drawImage(
  image: HTMLImageElement,
  dimensions: Dimensions,
  format: ImageFormat,
  contain = false,
): HTMLCanvasElement {
  const { width, height } = dimensions;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process this image size. Try a smaller image.");

  if (format === "image/jpeg") {
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
  }

  context.imageSmoothingQuality = "high";
  if (contain) {
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const w = Math.max(1, Math.round(image.naturalWidth * scale));
    const h = Math.max(1, Math.round(image.naturalHeight * scale));
    context.drawImage(image, Math.floor((width - w) / 2), Math.floor((height - h) / 2), w, h);
  } else {
    context.drawImage(image, 0, 0, width, height);
  }
  return canvas;
}

function encodeImage(canvas: HTMLCanvasElement, format: ImageFormat, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob || !blob.size) {
        reject(new Error("The image could not be exported. Try smaller dimensions."));
      } else if (blob.type !== format) {
        reject(new Error(`This browser cannot export ${imageExtensions[format].toUpperCase()}. Choose another format.`));
      } else {
        resolve(blob);
      }
    }, format, quality);
  });
}

export async function resizeLocalImage(
  image: HTMLImageElement,
  dimensions: Dimensions,
  format: ImageFormat,
  contain = false,
): Promise<Blob> {
  if (!fitsCanvas(dimensions)) {
    throw new Error("Use whole pixel dimensions up to 8,192 px per side and 16 megapixels total.");
  }

  const canvas = drawImage(image, dimensions, format, contain);
  try {
    return await encodeImage(canvas, format, format === "image/png" ? undefined : 0.92);
  } finally {
    canvas.width = canvas.height = 1;
  }
}

function scaleDimensions({ width, height }: Dimensions, scale: number): Dimensions {
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
  };
}

async function bestImageWithinLimit(
  canvas: HTMLCanvasElement,
  format: "image/jpeg" | "image/webp",
  maxBytes: number,
  smallest: Blob,
): Promise<Blob> {
  let low = MIN_QUALITY;
  let high = MAX_QUALITY;
  let best = smallest;

  for (let attempt = 0; attempt < 7; attempt += 1) {
    const quality = (low + high) / 2;
    const blob = await encodeImage(canvas, format, quality);
    if (blob.size <= maxBytes) {
      best = blob;
      low = quality;
    } else {
      high = quality;
    }
  }

  return best;
}

export async function compressLocalImage(
  image: HTMLImageElement,
  format: "image/jpeg" | "image/webp",
  maxBytes: number,
  allowSmallerDimensions: boolean,
): Promise<CompressedImage> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1_000) {
    throw new Error("Enter a file size limit of at least 1 KB.");
  }

  let dimensions = { width: image.naturalWidth, height: image.naturalHeight };
  if (!fitsCanvas(dimensions)) {
    if (!allowSmallerDimensions) {
      throw new Error("This image exceeds the export dimensions. Enable smaller dimensions or resize it first.");
    }

    const { width, height } = dimensions;
    const scale = Math.min(
      MAX_IMAGE_SIDE / width,
      MAX_IMAGE_SIDE / height,
      Math.sqrt(MAX_IMAGE_PIXELS / (width * height)),
    );
    dimensions = scaleDimensions(dimensions, scale);
  }

  while (true) {
    const canvas = drawImage(image, dimensions, format);

    try {
      const fullQuality = await encodeImage(canvas, format, MAX_QUALITY);
      if (fullQuality.size <= maxBytes) return { ...dimensions, blob: fullQuality };

      const smallest = await encodeImage(canvas, format, MIN_QUALITY);
      if (smallest.size <= maxBytes) {
        const blob = await bestImageWithinLimit(canvas, format, maxBytes, smallest);
        return { ...dimensions, blob };
      }

      if (!allowSmallerDimensions) {
        throw new Error("This image cannot reach the file size limit at its current dimensions. Enable smaller dimensions or enter a larger file size limit.");
      }

      if (dimensions.width === 1 && dimensions.height === 1) {
        throw new Error("This image cannot reach that file size limit. Enter a larger file size limit.");
      }

      const scale = Math.max(0.45, Math.min(0.85, Math.sqrt(maxBytes / smallest.size)));
      dimensions = scaleDimensions(dimensions, scale);
    } finally {
      canvas.width = canvas.height = 1;
    }
  }
}

// The horizontal pass keeps color premultiplied by alpha so that transparent
// neighbors cannot tint the visible edges of a cutout.
function blurRow(data: Uint8ClampedArray, row: number, width: number, blurred: Uint32Array) {
  const start = row * width * 4;
  const end = start + width * 4 - 4;

  for (let offset = start; offset <= end; offset += 4) {
    const left = offset === start ? offset : offset - 4;
    const right = offset === end ? offset : offset + 4;
    const leftAlpha = data[left + 3];
    const centerAlpha = data[offset + 3] * 2;
    const rightAlpha = data[right + 3];
    const index = offset - start;

    blurred[index] = data[left] * leftAlpha + data[offset] * centerAlpha + data[right] * rightAlpha;
    blurred[index + 1] = data[left + 1] * leftAlpha + data[offset + 1] * centerAlpha + data[right + 1] * rightAlpha;
    blurred[index + 2] = data[left + 2] * leftAlpha + data[offset + 2] * centerAlpha + data[right + 2] * rightAlpha;
    blurred[index + 3] = leftAlpha + centerAlpha + rightAlpha;
  }
}

async function sharpenImage(context: CanvasRenderingContext2D, { width, height }: Dimensions, strength: number) {
  const imageData = context.getImageData(0, 0, width, height);
  const { data } = imageData;
  const rowLength = width * 4;
  let previous = new Uint32Array(rowLength);
  let current = new Uint32Array(rowLength);
  let next = new Uint32Array(rowLength);
  const rowsPerBatch = Math.max(1, Math.floor(524_288 / width));

  blurRow(data, 0, width, current);
  if (height > 1) blurRow(data, 1, width, next);

  // The second [1, 2, 1] pass yields a 3×3 Gaussian. Reuse three rows
  // so sharpening does not allocate a second full image buffer.
  for (let row = 0; row < height; row += 1) {
    const upper = row === 0 ? current : previous;
    const lower = row === height - 1 ? current : next;
    const start = row * rowLength;

    for (let index = 0; index < rowLength; index += 4) {
      const offset = start + index;
      if (data[offset + 3] === 0) continue;

      const alpha = upper[index + 3] + 2 * current[index + 3] + lower[index + 3];
      for (let channel = 0; channel < 3; channel += 1) {
        const at = index + channel;
        const blurred = (upper[at] + 2 * current[at] + lower[at]) / alpha;
        const original = data[offset + channel];
        data[offset + channel] = original + strength * (original - blurred);
      }
    }

    if (row + 1 < height) {
      const reusable = previous;
      previous = current;
      current = next;
      next = reusable;
      if (row + 2 < height) blurRow(data, row + 2, width, next);

      if ((row + 1) % rowsPerBatch === 0) {
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    }
  }

  context.putImageData(imageData, 0, 0);
}

export async function upscaleLocalImage(
  image: HTMLImageElement,
  scale: number,
  sharpening: number,
  format: ImageFormat,
): Promise<Dimensions & { blob: Blob }> {
  if (![2, 3, 4].includes(scale)) throw new Error("Choose 2×, 3× or 4× enlargement.");
  if (!Number.isFinite(sharpening) || sharpening < 0 || sharpening > 1) {
    throw new Error("Set sharpening between 0% and 100%.");
  }

  const dimensions = { width: image.naturalWidth * scale, height: image.naturalHeight * scale };
  if (!fitsCanvas(dimensions)) {
    throw new Error("This enlargement exceeds 8,192 pixels per side or 16 megapixels. Choose a smaller enlargement or starting image.");
  }

  const canvas = drawImage(image, dimensions, format);
  try {
    if (sharpening > 0) {
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser could not sharpen this image. Try a smaller image.");
      await sharpenImage(context, dimensions, sharpening);
    }

    const blob = await encodeImage(canvas, format, format === "image/png" ? undefined : MAX_QUALITY);
    return { ...dimensions, blob };
  } finally {
    canvas.width = canvas.height = 1;
  }
}
