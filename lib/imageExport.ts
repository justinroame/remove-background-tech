import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import sharp from "sharp";

export const exportBackgrounds = ["none", "white", "black"] as const;
export type ExportBackground = (typeof exportBackgrounds)[number];

function exportKey() {
  const secret = process.env.IMAGE_EXPORT_SECRET || process.env.REPLICATE_API_TOKEN;
  if (!secret) throw new Error("Image export is unavailable");
  return createHash("sha256").update("image-export-v1\0").update(secret).digest();
}

export function sealImage(image: Buffer) {
  const expires = String(Date.now() + 24 * 60 * 60 * 1000);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", exportKey(), iv);
  cipher.setAAD(Buffer.from(expires));
  const encrypted = Buffer.concat([cipher.update(image), cipher.final()]);
  return `${expires}.${Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url")}`;
}

export function openImage(ticket: string) {
  const [expires, data] = ticket.split(".");
  if (!/^\d{13}$/.test(expires) || Number(expires) <= Date.now() || !data || data.length > 4_200_000) {
    throw new Error("Invalid image export");
  }
  const payload = Buffer.from(data, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", exportKey(), payload.subarray(0, 12));
  decipher.setAAD(Buffer.from(expires));
  decipher.setAuthTag(payload.subarray(12, 28));
  return Buffer.concat([decipher.update(payload.subarray(28)), decipher.final()]);
}

export async function watermarkedPreview(image: Buffer) {
  const resized = await sharp(image).resize(900, 900, { fit: "inside", withoutEnlargement: true })
    .webp().toBuffer({ resolveWithObject: true });
  const { width, height } = resized.info;
  const size = Math.max(12, Math.round(width / 22));
  const watermark = Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"><text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${size}" font-weight="bold" fill="white" stroke="#222" stroke-width="1" paint-order="stroke" opacity=".85">remove-background.tech</text></svg>`
  );
  const preview = await sharp(resized.data).composite([{ input: watermark }]).webp().toBuffer();
  return `data:image/webp;base64,${preview.toString("base64")}`;
}
