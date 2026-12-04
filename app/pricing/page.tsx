import type { Metadata } from "next";
import { Suspense } from "react";
import PricingInner from "./pricing-inner";

const title = "Background Remover Pricing | One-Time PNG Credits";
const description = "Compare one-time credit packs for watermark-free PNG downloads. The standard starter pack includes 5 clean downloads for $3.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pricing" },
  openGraph: { title, description, url: "/pricing" },
  twitter: { title, description, card: "summary" },
};

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading pricing…</div>}>
      <PricingInner />
    </Suspense>
  );
}
