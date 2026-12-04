import Link from "next/link";
import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import HomeUploader from "@/components/HomeUploader";

export const metadata = backgroundPageMetadata(
  "/",
  "Background Remover for Photos, Products, and Logos",
  "An online background remover for photos, product images, and logos. Preview a cutout without an account and download a transparent, white, or black PNG.",
  "website",
);

export default function HomePage() {
  return (
    <main>
      <HomeUploader />
      <section className="mx-auto max-w-4xl px-6 py-10">
        <h2 className="text-2xl font-semibold">Find the right background removal tool</h2>
        <ul className="mt-4 grid gap-3 text-blue-700 sm:grid-cols-2">
          <li><Link href="/remove-background" className="underline">Remove a photo background online</Link></li>
          <li><Link href="/remove-background-from-image" className="underline">Remove a background from an image</Link></li>
          <li><Link href="/blog/transparent-png-maker" className="underline">Transparent PNG Maker</Link></li>
          <li><Link href="/ai-background-remover" className="underline">AI background remover</Link></li>
          <li><Link href="/blog/best-background-remover-2025" className="underline">Why choose us? Compare background removers</Link></li>
          <li><Link href="/blog" className="underline">Browse the Background Removal Library</Link></li>
        </ul>
      </section>
    </main>
  );
}
