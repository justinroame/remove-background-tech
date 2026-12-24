import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq, like } from "drizzle-orm";
import { db } from "@/db";
import { credits, users } from "@/db/schema";
import { getStripe } from "@/lib/stripe";

export const WELCOME_CREDITS = 15;
export const WELCOME_PRICE = 500;
export const WELCOME_OFFER = "welcome-15-v1";
const cookieName = "rb_welcome_offer";
const duration = 60 * 60 * 1000;

function sign(deadline: string) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error("Checkout is unavailable");
  return createHmac("sha256", secret).update(`${WELCOME_OFFER}:${deadline}`).digest("hex");
}

export async function readWelcomeDeadline(): Promise<number | null> {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  const [timestamp, hash] = value.split(".");
  if (!/^\d{13}$/.test(timestamp) || !hash || !/^[a-f0-9]{64}$/.test(hash)) return 0;
  return timingSafeEqual(Buffer.from(hash), Buffer.from(sign(timestamp))) ? Number(timestamp) : 0;
}

export function setWelcomeDeadline(response: NextResponse, deadline: number) {
  response.cookies.set(cookieName, `${deadline}.${sign(String(deadline))}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 365 * 24 * 60 * 60,
    path: "/",
  });
}

export function createWelcomeDeadline(now: number) {
  return now + duration;
}

export function hasPaidCredits(userId: number) {
  return db.select({ id: credits.id }).from(credits)
    .where(and(eq(credits.userId, userId), like(credits.source, "STRIPE_SESSION:%")))
    .limit(1).then(rows => rows.length > 0);
}

export async function startWelcomeCheckout(userId: number, origin: string, deadline: number) {
  const stripe = getStripe();
  return db.transaction(async tx => {
    const [user] = await tx.select().from(users).where(eq(users.id, userId)).for("update");
    if (!user || deadline <= Date.now()) return null;

    const [purchase] = await tx.select({ id: credits.id }).from(credits)
      .where(and(eq(credits.userId, userId), like(credits.source, "STRIPE_SESSION:%"))).limit(1);
    if (purchase) return null;

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: String(user.id) },
      }, { idempotencyKey: `rb-customer-${user.id}` });
      customerId = customer.id;
      await tx.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, user.id));
    }

    let openUrl: string | null = null;
    for await (const session of stripe.checkout.sessions.list({ customer: customerId, limit: 100 })) {
      if (session.payment_status === "paid") return null;
      if (session.metadata?.offer !== WELCOME_OFFER) continue;
      if (session.status === "open" && session.url) {
        openUrl = session.url;
      }
    }
    if (openUrl) return openUrl;
    if (deadline <= Date.now()) return null;

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [{
        price_data: {
          currency: "usd",
          unit_amount: WELCOME_PRICE,
          product_data: { name: "First purchase offer — 15 background-removal credits" },
        },
        quantity: 1,
      }],
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: `${origin}/pricing?success=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
      metadata: { userId: String(userId), credits: String(WELCOME_CREDITS), offer: WELCOME_OFFER },
    });
    return session.url;
  });
}
