import ColorRemover from "@/components/ColorRemover";
import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import Link from "next/link";

export const metadata = backgroundPageMetadata(
  "/remove-color",
  "Remove a Background Color from an Image | Free Transparent PNG",
  "Click a color to make it transparent in a logo or graphic. Adjust tolerance and download a clean PNG without a watermark or account.",
  "website",
);

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-bold">Remove a background color</h1>
      <p className="my-4">Make a solid color transparent across your image, including inside letters. Your file stays in your browser. No watermark or signup.</p>
      <ColorRemover />
      <p className="mt-8">If your subject shares the background color or the backdrop is busy, try the <Link className="underline text-blue-700" href="/">AI background remover</Link> for a watermarked preview.</p>
    </main>
  );
}
