import type { Metadata } from "next";

import { Suspense } from "react";
import EditorContent from "./EditorContent";

export const metadata: Metadata = {
  title: "Image Editor | Remove-Background.Tech",
  robots: { index: false, follow: true },
};

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="text-center p-20">Loading editor…</div>}>
      <EditorContent />
    </Suspense>
  );
}
