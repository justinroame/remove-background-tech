import Link from "next/link";
import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import HomeUploader from "@/components/HomeUploader";

export const metadata = backgroundPageMetadata(
  "/",
  "Background Remover | Remove an Image Background Online",
  "Remove the background from a photo, product image, or logo online. Try a free watermarked preview without an account and export your cutout as a PNG.",
  "website",
);

export default function HomePage() {
  return (
    <main>
      <HomeUploader />
      <section className="mx-auto max-w-4xl px-6 pb-2 pt-8">
        <h2 className="text-2xl font-semibold">Free image tools</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Link href="/image-resizer" className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-400">
            <span className="font-semibold text-blue-700">Image resizer</span>
            <span className="mt-1 block text-sm text-slate-700">Set the width and height of a JPG, PNG or WebP.</span>
          </Link>
          <Link href="/image-compressor" className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-400">
            <span className="font-semibold text-blue-700">Image compressor</span>
            <span className="mt-1 block text-sm text-slate-700">Shrink a photo to 100 KB or your own file-size limit.</span>
          </Link>
          <Link href="/image-upscaler" className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-400">
            <span className="font-semibold text-blue-700">Image upscaler</span>
            <span className="mt-1 block text-sm text-slate-700">Enlarge a small image up to 4× and sharpen soft edges.</span>
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-6 py-10">
        <h2 className="text-2xl font-semibold">Find the right background removal tool</h2>
        <ul className="mt-4 grid gap-3 text-blue-700 sm:grid-cols-2">
          <li><Link href="/remove-background" className="underline">Remove a photo background online</Link></li>
          <li><Link href="/remove-background-from-image" className="underline">Remove a background from an image</Link></li>
          <li><Link href="/blog/transparent-png-maker" className="underline">Remove a background and make a transparent PNG</Link></li>
          <li><Link href="/ai-background-remover" className="underline">AI background remover</Link></li>
          <li><Link href="/blog/best-background-remover-2025" className="underline">Why choose us? Compare background removers</Link></li>
          <li><Link href="/blog" className="underline">Browse the Background Removal Library</Link></li>
        </ul>
      </section>
    </main>
  );
}
