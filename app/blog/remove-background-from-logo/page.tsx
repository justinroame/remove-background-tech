import BackgroundExample from "@/components/BackgroundExample";
import Link from "next/link";
import { BackgroundGuide, guideMetadata } from "@/components/BackgroundGuide";

const title = "Logo Background Remover";
const intro = "Turn a logo on a solid or colored background into a transparent PNG. Check the letters and fine edges in a free watermarked preview before downloading a clean copy.";

export const metadata = guideMetadata("remove-background-from-logo", "Logo Background Remover | Make a Logo Transparent", intro);

export default function Page() {
  return (
    <BackgroundGuide title={title} intro={intro} uploadLabel="Upload Logo">
      <p>Solid background? <Link href="/remove-color">Remove one color for free without a watermark</Link>.</p>
      <BackgroundExample image="crustpunks-wordmark" label="CrustPunks logo before and after background removal" wide
        before="White CrustPunks wordmark cropped from the black storefront header"
        after="The white CrustPunks wordmark after removing the black backdrop, shown over dark slate with a preview watermark"
        note="We cropped the wordmark from the CrustPunks header and ran it through the tool. The dark slate behind the result is a page color. Zoom in around the distressed edges to check that the texture you want is still intact." />
      <section>
        <h2>How to make a logo background transparent</h2>
        <ol>
          <li>Use the largest, clearest version of your logo you have. Leave space around the mark if the original is tightly cropped.</li>
          <li>Upload it and keep <strong>Transparent background</strong> selected in the editor.</li>
          <li>Try the white and black background controls to spot halos and check the holes inside letters. Switch back to <strong>Transparent background</strong> before saving.</li>
          <li>Download the watermarked preview or use one credit for the clean PNG.</li>
        </ol>
      </section>
      <section>
        <h2>Keep white lettering and fine details</h2>
        <p>White parts of a logo can blend into a white background, especially after a screenshot has been compressed. If thin strokes or lettering disappear, try a sharper original with better contrast. If you already have a transparent PNG or the original vector artwork, start with that file for your website or print job.</p>
      </section>
      <section>
        <h2>PNG or SVG for a logo?</h2>
        <p>PNG is useful when you need a transparent raster image for a site, slide, or social graphic. Use the original SVG when you need the mark to stay sharp at very different sizes. Background removal creates a PNG cutout and does not turn a raster image into a vector.</p>
      </section>
      <section>
        <h2>Related guides</h2>
        <ul>
          <li><Link href="/blog/transparent-png-maker">Remove a solid backdrop from an existing PNG</Link></li>
          <li><Link href="/blog/transparent-png-maker">Transparent PNG maker and transparency checks</Link></li>
          <li><Link href="/blog/how-to-remove-background-from-image">How to remove a background from an image</Link></li>
        </ul>
      </section>
    </BackgroundGuide>
  );
}
