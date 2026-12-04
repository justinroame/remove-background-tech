import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/serverAuth";
import { getStripe } from "@/lib/stripe";
import { fulfillCreditCheckout } from "@/lib/stripeCredits";

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionId = String(body?.sessionId || "").trim();
    if (!sessionId) return NextResponse.json({ error: "MISSING_SESSION_ID" }, { status: 400 });

    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (Number(session.metadata?.userId) !== user.id) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    if (session.payment_status !== "paid") {
      return NextResponse.json({ error: "PAYMENT_NOT_COMPLETE" }, { status: 409 });
    }

    const result = await fulfillCreditCheckout(session, user.id);
    if (!result) return NextResponse.json({ error: "INVALID_CREDIT_METADATA" }, { status: 400 });
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("Finalize checkout error:", err);
    return NextResponse.json({ error: "FINALIZE_FAILED" }, { status: 500 });
  }
}
