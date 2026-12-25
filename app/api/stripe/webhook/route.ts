import { fulfillCreditCheckout } from "@/lib/stripeCredits";
import { WELCOME_OFFER } from "@/lib/welcomeOffer";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripe();

  const sig = (await headers()).get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 400 }
    );
  }

  const body = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      webhookSecret
    );
  } catch (err) {
    console.error("Webhook signature failed", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.metadata?.offer === WELCOME_OFFER && session.payment_status === "paid") {
      try {
        const result = await fulfillCreditCheckout(session, Number(session.metadata.userId));
        if (!result) return NextResponse.json({ error: "Invalid credit purchase" }, { status: 400 });
      } catch {
        return NextResponse.json({ error: "Unable to fulfill purchase" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
