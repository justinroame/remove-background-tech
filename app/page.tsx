import type { Metadata } from "next";
import HomeUploader from "@/components/HomeUploader";

export const metadata: Metadata = {
  title: "Background Remover | Remove Background from an Image Online",
  description: "Remove the background from a photo, product image, or logo. Try a free watermarked PNG preview without an account, or use a credit for a clean PNG.",
  alternates: { canonical: "https://remove-background.tech/" },
};

export default function HomePage() {
  return <main><HomeUploader /></main>;
}
