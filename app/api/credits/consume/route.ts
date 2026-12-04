import { getUserFromRequest } from "@/lib/serverAuth";
import { consumeCredits } from "@/lib/credits";

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const amount = body?.count ?? 1;
  if (!Number.isSafeInteger(amount) || amount < 1) {
    return Response.json({ error: "INVALID_COUNT" }, { status: 400 });
  }

  try {
    await consumeCredits(user.id, amount);
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Not enough credits") {
      return Response.json({ error: "NO_CREDITS" }, { status: 402 });
    }
    return Response.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
