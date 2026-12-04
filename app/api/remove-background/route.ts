import sharp from "sharp";
import { sealImage, watermarkedPreview } from "@/lib/imageExport";
import { ProcessingUnavailableError, removeBackground } from "@/lib/removeBackground";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return Response.json({ error: "No image uploaded" }, { status: 400 });
    }

    const result = await removeBackground(file);
    let clean = await sharp(result).webp({ lossless: true }).toBuffer();
    if (clean.length > 2_800_000) {
      clean = await sharp(result).webp({ quality: 94 }).toBuffer();
    }
    if (clean.length > 2_800_000) {
      return Response.json({ error: "The result is too large. Please try a smaller image." }, { status: 413 });
    }
    return Response.json({ preview: await watermarkedPreview(clean), ticket: sealImage(clean) }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err: any) {
    if (err instanceof ProcessingUnavailableError) {
      return Response.json({ error: err.message }, { status: 503 });
    }
    console.error("Background removal failed:", err?.name);
    return Response.json(
      { error: err?.message ?? "Background removal failed" },
      { status: 500 }
    );
  }
}
