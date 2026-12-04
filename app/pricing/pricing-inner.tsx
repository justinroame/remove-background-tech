"use client";

import { useEffect, useMemo, useState } from "react";
import { track } from "@vercel/analytics/react";
import { useRouter, useSearchParams } from "next/navigation";

type CreditOption = {
  credits: number;
  label: string;
  priceLabel: string;
};

const CREDIT_OPTIONS: CreditOption[] = [
  { credits: 5, label: "5 credits", priceLabel: "$3" },
  { credits: 15, label: "15 credits", priceLabel: "$9" },
  { credits: 50, label: "50 credits", priceLabel: "$26" },
  { credits: 100, label: "100 credits", priceLabel: "$45" },
  { credits: 400, label: "400 credits", priceLabel: "$169" },
  { credits: 800, label: "800 credits", priceLabel: "$299" },
];

export default function PricingInner() {
  const [selectedCredits, setSelectedCredits] = useState<number>(5);
  const [checkoutError, setCheckoutError] = useState("");
  const [loading, setLoading] = useState(false);
  const [offerEndsAt, setOfferEndsAt] = useState(0);
  const [offerTime, setOfferTime] = useState(0);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const credits = Number(searchParams.get("credits"));
    if (CREDIT_OPTIONS.some(option => option.credits === credits)) setSelectedCredits(credits);
  }, [searchParams]);

  useEffect(() => {
    const success = searchParams.get("success");
    const sessionId = searchParams.get("session_id");
    if (success !== "1" || !sessionId) return;

    (async () => {
      try {
        const res = await fetch("/api/stripe/finalize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          alert(data?.error || "Payment succeeded, but credit sync failed. Contact support.");
          return;
        }

        const analyticsKey = `checkout-confirmed:${sessionId}`;
        if (!sessionStorage.getItem(analyticsKey)) {
          track("checkout_confirmed");
          sessionStorage.setItem(analyticsKey, "1");
        }
        window.dispatchEvent(new Event("credits-updated"));
        window.dispatchEvent(new Event("auth-changed"));
        router.replace("/editor");
      } catch {
        alert("Payment succeeded, but we could not sync credits automatically.");
      }
    })();
  }, [router, searchParams]);

  useEffect(() => {
    if (searchParams.get("success") === "1") return;
    let active = true;
    fetch("/api/welcome-offer", { method: "POST" })
      .then(res => res.json())
      .then(offer => {
        if (!active || !offer.available) return;
        const remaining = Math.max(0, offer.deadline - offer.now);
        setOfferTime(remaining);
        setOfferEndsAt(Date.now() + remaining);
        track("welcome_offer_viewed");
      })
      .catch(() => {});
    return () => { active = false; };
  }, [searchParams]);

  useEffect(() => {
    if (!offerEndsAt) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, offerEndsAt - Date.now());
      setOfferTime(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [offerEndsAt]);

  const selected = useMemo(
    () => CREDIT_OPTIONS.find((o) => o.credits === selectedCredits) ?? CREDIT_OPTIONS[0],
    [selectedCredits]
  );

  const handleCheckout = async (welcome = false) => {
    setCheckoutError("");
    setLoading(true);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(welcome ? { offer: "welcome" } : { credits: selectedCredits }),
      });

      if (res.status === 401) {
        router.push(welcome ? "/auth/login?welcome=1" : `/auth/login?credits=${selectedCredits}`);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        if (welcome && [409, 410].includes(res.status)) setOfferTime(0);
        setCheckoutError(data?.error || "Unable to start checkout. Please try again.");
        return;
      }

      track("checkout_started", { credits: welcome ? 15 : selectedCredits, offer: welcome });
      window.location.href = data.url;
    } catch {
      setCheckoutError("Unable to start checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-12">
      <div className="mx-auto max-w-xl">
        <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-100">
          {checkoutError && <p role="alert" className="mb-4 text-red-700">{checkoutError}</p>}
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Buy Credits</h1>
          <p className="mt-2 text-slate-600">Each credit downloads one PNG without the watermark. One-time purchase.</p>

          {offerTime > 0 && (
            <section aria-labelledby="welcome-offer" className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <h2 id="welcome-offer" className="text-xl font-semibold text-slate-900">First purchase offer</h2>
              <p className="mt-2 text-2xl font-bold text-blue-900">15 credits for $5</p>
              <p className="mt-1 text-sm text-slate-700">Regular price $9. Start checkout within {Math.floor(Math.ceil(offerTime / 1000) / 60)}:{String(Math.ceil(offerTime / 1000) % 60).padStart(2, "0")}.</p>
              <button type="button" onClick={() => handleCheckout(true)} disabled={loading}
                className="mt-4 w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                Get 15 credits for $5
              </button>
            </section>
          )}

          <div className="mt-8 space-y-3">
            <label htmlFor="credit-pack" className="block text-sm font-medium text-slate-700">
              Credit package
            </label>
            <select
              id="credit-pack"
              value={selectedCredits}
              onChange={(e) => setSelectedCredits(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {CREDIT_OPTIONS.map((option) => (
                <option key={option.credits} value={option.credits}>
                  {option.label} — {option.priceLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 px-5 py-4 border border-slate-200">
            <p className="text-sm text-slate-500">Selected package</p>
            <p className="text-xl font-semibold text-slate-900">
              {selected.label} <span className="text-blue-600">({selected.priceLabel})</span>
            </p>
          </div>

          <button
            onClick={() => handleCheckout()}
            disabled={loading}
            className="mt-7 w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Redirecting…" : "Continue to secure checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
