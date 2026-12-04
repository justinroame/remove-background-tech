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
    return Response.json(result);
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
