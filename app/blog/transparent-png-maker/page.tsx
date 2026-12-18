import BackgroundExample from "@/components/BackgroundExample";
import Link from "next/link";
import { BackgroundGuide, guideMetadata } from "@/components/BackgroundGuide";

const title = "Transparent PNG Maker";
const intro = "Remove the background from a PNG, JPG, or WebP and save the cutout as a transparent PNG. Download a free watermarked PNG without an account or use one credit for a clean export.";

export const metadata = guideMetadata("transparent-png-maker", "Transparent PNG Maker | Remove Background from PNG", intro);

export default function Page() {
  return (
    <BackgroundGuide title={title} intro={intro} uploadLabel="Upload Image to Make a PNG">
      <p>Solid background? <Link href="/remove-color">Remove one color for free without a watermark</Link>.</p>
      <BackgroundExample image="trunwel-beetroot-bottle" label="TRUNWEL bottle before and after background removal"
        before="Original TRUNWEL beetroot bottle product image on a pale backdrop"
        after="TRUNWEL beetroot bottle cutout with a transparent background and a preview watermark"
        note="We ran the TRUNWEL beetroot listing image through this tool. The pale backdrop and floor shadow were removed. The checkerboard is the page backdrop used to show transparency." />
      <section>
        <h2>How to remove a background and save a transparent PNG</h2>
        <ol>
          <li>Upload a PNG, JPG, or WebP. Use the original file for the clearest edges.</li>
          <li>In the editor, leave <strong>Transparent background</strong> selected. Inspect the edges around the subject before you export.</li>
          <li>Choose <strong>Download Free Preview</strong> to save a watermarked PNG. Choose <strong>Download Without Watermark</strong> to use one credit for the clean image.</li>
        </ol>
      </section>
      <section>
        <h2>How to check whether a PNG is actually transparent</h2>
        <p>Place the file over a dark background and then a bright one. If the new color shows through around the subject, that area is transparent. A white box or a visible checkerboard in both tests means those pixels are part of the image. Saving a JPG as a PNG keeps the original pixels, including the background.</p>
      </section>
      <section>
        <h2>Remove a solid background from a logo PNG</h2>
        <BackgroundExample
          image="crustpunks-wordmark"
          label="CrustPunks logo before and after background removal"
          before="Original white CrustPunks wordmark on a solid background"
          after="White CrustPunks wordmark cutout displayed on a dark preview background"
          note="The dark preview makes it easier to see the white lettering and check the spaces around it before exporting a transparent PNG."
          wide
        />
      </section>
      <section>
        <h2>How to remove a white background from an image</h2>
        <p>Upload the image even if the backdrop looks pure white. Keep transparency selected so the white backdrop is removed rather than replaced. Check white parts of the subject over a dark color before exporting. If you want to keep the subject and replace its surroundings with white, use the <Link href="/blog/white-background-product-photos">white background maker</Link>.</p>
      </section>
      <section>
        <h2>Related guides</h2>
        <ul>
          <li><Link href="/">Background remover for photos and product images</Link></li>
          <li><Link href="/blog/remove-background-from-logo">Remove the background from a logo</Link></li>
          <li><Link href="/blog/white-background-product-photos">Make the background white for a product photo</Link></li>
          <li><Link href="/blog/how-to-remove-background-from-image">How to remove a background from an image</Link></li>
        </ul>
      </section>
    </BackgroundGuide>
  );
}
