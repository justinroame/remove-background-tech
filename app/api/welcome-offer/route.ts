import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/serverAuth";
import { createWelcomeDeadline, hasPaidCredits, readWelcomeDeadline, setWelcomeDeadline } from "@/lib/welcomeOffer";

export async function POST() {
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ available: false });
  const user = await getUserFromRequest();
  if (user && await hasPaidCredits(user.id)) return NextResponse.json({ available: false });

  const now = Date.now();
  const existing = await readWelcomeDeadline();
  const deadline = existing ?? createWelcomeDeadline(now);
  const response = NextResponse.json({ available: deadline > now, deadline, now }, {
    headers: { "Cache-Control": "no-store" },
  });
  if (existing === null) setWelcomeDeadline(response, deadline);
  return response;
}
