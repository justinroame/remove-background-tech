import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import HomeUploader from "@/components/HomeUploader";

export function guideMetadata(slug: string, title: string, description: string): Metadata {
  return backgroundPageMetadata(`/blog/${slug}`, title, description);
}

export function backgroundPageMetadata(path: string, title: string, description: string, type: "article" | "website" = "article"): Metadata {
  const canonicalUrl = new URL(path, "https://remove-background.tech");
  canonicalUrl.search = "";
  canonicalUrl.hash = "";
  const url = canonicalUrl.href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type, siteName: "Remove Background Tech" },
    twitter: { title, description, card: "summary" },
  };
}

export function BackgroundGuide({ title, intro, uploadLabel, white, children }: {
  title: string;
  intro: string;
  uploadLabel?: string;
  white?: boolean;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
      <article>
        <Link href="/blog" className="text-sm font-medium text-blue-700 hover:underline">
          Background Removal Library
        </Link>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-700">{intro}</p>
        {uploadLabel && <HomeUploader embedded uploadLabel={uploadLabel} initialBackground={white ? "white" : undefined} />}
        <div className="space-y-9 text-base leading-7 text-slate-700 [&_a]:text-blue-700 [&_a]:underline [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-slate-900 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          {children}
        </div>
      </article>
    </main>
  );
}
