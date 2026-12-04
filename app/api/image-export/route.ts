import sharp from "sharp";
import { exportBackgrounds, openImage, type ExportBackground } from "@/lib/imageExport";
import { getUserFromRequest } from "@/lib/serverAuth";
import { consumeCredits } from "@/lib/credits";

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return Response.json({ error: "Sign in to use your credits." }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (typeof body?.ticket !== "string" || !exportBackgrounds.includes(body.background as ExportBackground)) {
    return Response.json({ error: "Invalid image download." }, { status: 400 });
  }

  let png: Buffer;
  try {
    const image = sharp(openImage(body.ticket));
    if (body.background !== "none") image.flatten({ background: body.background });
    png = await image.png().toBuffer();
    if (png.length > 4_000_000) {
      return Response.json({ error: "The PNG is too large to download. Try a smaller upload." }, { status: 413 });
    }
  } catch {
    return Response.json({ error: "This image expired or could not be opened. Please upload it again." }, { status: 400 });
  }

  try {
    await consumeCredits(user.id, 1);
  } catch (error) {
    if (error instanceof Error && error.message === "Not enough credits") {
      return Response.json({ error: "Buy credits to download without a watermark." }, { status: 402 });
    }
    return Response.json({ error: "Unable to use your credit. Please try again." }, { status: 500 });
  }

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": 'attachment; filename="background-removed.png"',
      "Cache-Control": "no-store",
    },
  });
}
