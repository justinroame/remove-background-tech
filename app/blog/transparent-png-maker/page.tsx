import Link from "next/link";
import { BackgroundGuide, guideMetadata } from "@/components/BackgroundGuide";

const title = "Transparent PNG Maker";
const intro = "Remove the background from an image and save it as a transparent PNG. Upload a photo, logo, or graphic to try a free watermarked preview without an account.";

export const metadata = guideMetadata("transparent-png-maker", "Transparent PNG Maker | Remove Background from a PNG or Photo", intro);

export default function Page() {
  return (
    <BackgroundGuide title={title} intro={intro} uploadLabel="Upload Image for PNG">
      <figure className="grid gap-4 sm:grid-cols-2">
        <div>
          <img src="/iphone-product.jpg" alt="Original phone product photo with its background" width={1024} height={1024} loading="lazy" className="aspect-square w-full rounded-xl border object-contain" />
          <p className="mt-2 text-sm font-medium">Original image</p>
        </div>
        <div>
          <img src="/demos/iphone-product.webp" alt="Phone cutout on a checkerboard to show transparent pixels, with a preview watermark" width={512} height={512} loading="lazy" className="aspect-square w-full rounded-xl border bg-[url('/checkerboard.png')] object-contain" />
          <p className="mt-2 text-sm font-medium">Watermarked preview with a transparent background</p>
        </div>
      </figure>
      <section>
        <h2>How to remove a background and save a transparent PNG</h2>
        <ol>
          <li>Upload the image above. You can start with a JPG or a PNG.</li>
          <li>In the editor, leave <strong>Transparent background</strong> selected. Inspect the edges around the subject before you export.</li>
          <li>Choose <strong>Download Free Preview</strong> to save a watermarked PNG. Choose <strong>Download Without Watermark</strong> to use one credit for the clean image.</li>
        </ol>
      </section>
      <section>
        <h2>How to check whether a PNG is actually transparent</h2>
        <p>Place the file over a dark background and then a bright one. If the new color shows through around the subject, that area is transparent. A white box or a visible checkerboard in both tests means those pixels are part of the image. Saving a JPG as a PNG keeps the original pixels, including the background.</p>
      </section>
      <section>
        <h2>How to remove a white background from an image</h2>
        <p>Upload the image even if the backdrop looks pure white. Keep transparency selected so the white backdrop is removed rather than replaced. Check white parts of the subject over a dark color before exporting. If you want to keep the subject and replace its surroundings with white, use the <Link href="/blog/white-background-product-photos">white background maker</Link>.</p>
      </section>
      <section>
        <h2>Related guides</h2>
        <ul>
          <li><Link href="/remove-background-png">Remove a background and save it as PNG</Link></li>
          <li><Link href="/blog/remove-background-from-logo">Remove the background from a logo</Link></li>
          <li><Link href="/blog/white-background-product-photos">Make the background white for a product photo</Link></li>
          <li><Link href="/blog/how-to-remove-background-from-image">How to remove a background from an image</Link></li>
        </ul>
      </section>
    </BackgroundGuide>
  );
}
