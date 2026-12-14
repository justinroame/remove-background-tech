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
  context.drawImage(image, 0, 0, width, height);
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
): Promise<Blob> {
  if (!fitsCanvas(dimensions)) {
    throw new Error("Use whole pixel dimensions up to 8,192 px per side and 16 megapixels total.");
  }

  const canvas = drawImage(image, dimensions, format);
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
