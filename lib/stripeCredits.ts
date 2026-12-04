import "server-only";

import type Stripe from "stripe";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { credits, users } from "@/db/schema";
import { WELCOME_CREDITS, WELCOME_OFFER, WELCOME_PRICE } from "@/lib/welcomeOffer";

export async function fulfillCreditCheckout(session: Stripe.Checkout.Session, userId: number) {
  const purchased = Number(session.metadata?.credits);
  const welcome = session.metadata?.offer === WELCOME_OFFER;
  if (session.mode !== "payment" || session.payment_status !== "paid" ||
      Number(session.metadata?.userId) !== userId || !Number.isSafeInteger(purchased) || purchased < 1 ||
      (welcome && (purchased !== WELCOME_CREDITS ||
        session.amount_subtotal !== WELCOME_PRICE || session.currency !== "usd"))) {
    return null;
  }

  const source = `STRIPE_SESSION:${session.id}`;
  return db.transaction(async tx => {
    const [user] = await tx.select({ total: users.totalCredits }).from(users)
      .where(eq(users.id, userId)).for("update");
    if (!user) return null;

    const [existing] = await tx.select({ id: credits.id }).from(credits)
      .where(and(eq(credits.userId, userId), eq(credits.source, source))).limit(1);
    if (existing) return { total: user.total, alreadyApplied: true };

    const now = new Date();
    await tx.insert(credits).values({
      userId,
      source,
      amount: purchased,
      expiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
    });

    const [summary] = await tx.select({ total: sql<number>`COALESCE(SUM(${credits.amount}), 0)::integer` })
      .from(credits).where(and(eq(credits.userId, userId), gt(credits.expiresAt, now)));
    const total = summary.total;
    await tx.update(users).set({ totalCredits: total }).where(eq(users.id, userId));
    return { total, alreadyApplied: false };
  });
}
