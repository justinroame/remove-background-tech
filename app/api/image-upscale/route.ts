import {
  AiUpscaleInputError,
  AiUpscaleProviderError,
  prepareAiUpscale,
  runAiUpscale,
} from "@/lib/ai-upscale";
import { AiUpscaleLimitError, reserveAiUpscale } from "@/lib/ai-upscale-quota";

export const runtime = "nodejs";
export const maxDuration = 90;

function errorResponse(error: string, status: number, retryAfter?: number) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter) headers.set("Retry-After", String(retryAfter));
  return Response.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return errorResponse("Start AI enhancement from the image upscaler page.", 403);
  }
  if (!process.env.REPLICATE_API_TOKEN || !process.env.DATABASE_URL) {
    return errorResponse("AI Enhance is temporarily unavailable. Basic mode is available.", 503);
  }

  const form = await request.formData().catch(() => null);
  const image = form?.get("image");
  const scale = form?.get("scale");
  if (!image || typeof image === "string" || (scale !== "2" && scale !== "4")) {
    return errorResponse("Choose an image and select either 2× or 4× enlargement.", 400);
  }

  try {
    const input = await prepareAiUpscale(image, scale === "2" ? 2 : 4);
    await reserveAiUpscale(request);
    const result = await runAiUpscale(input, form?.get("faceEnhance") === "true", request.signal);
    return new Response(new Uint8Array(result.bytes), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Disposition": 'attachment; filename="ai-upscaled.webp"',
        "Cache-Control": "no-store",
        "X-Image-Width": String(result.width),
        "X-Image-Height": String(result.height),
      },
    });
  } catch (error) {
    if (error instanceof AiUpscaleInputError) return errorResponse(error.message, 400);
    if (error instanceof AiUpscaleLimitError) {
      return errorResponse(error.message, 429, error.retryAfterSeconds);
    }
    if (error instanceof AiUpscaleProviderError) {
      console.error("AI upscale provider error:", error.message);
      return errorResponse(error.message, 502);
    }
    console.error("AI upscale unavailable:", error instanceof Error ? error.name : "UnknownError");
    return errorResponse("AI Enhance is temporarily unavailable. Please try again later or use Basic mode.", 503);
  }
}
