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

        track("checkout_confirmed", { credits: Number(data?.credits) || null });
        window.dispatchEvent(new Event("credits-updated"));
        window.dispatchEvent(new Event("auth-changed"));
        router.replace("/editor");
      } catch {
        alert("Payment succeeded, but we could not sync credits automatically.");
      }
    })();
  }, [router, searchParams]);

  const selected = useMemo(
    () => CREDIT_OPTIONS.find((o) => o.credits === selectedCredits) ?? CREDIT_OPTIONS[0],
    [selectedCredits]
  );

  const handleCheckout = async () => {
    setCheckoutError("");
    setLoading(true);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credits: selectedCredits,
          mode: "payment",
        }),
      });

      if (res.status === 401) {
        router.push(`/auth/login?credits=${selectedCredits}`);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        setCheckoutError(data?.error || "Unable to start checkout. Please try again.");
        return;
      }

      track("checkout_started", { credits: selectedCredits });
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
            onClick={handleCheckout}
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
