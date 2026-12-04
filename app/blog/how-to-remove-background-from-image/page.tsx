import Link from "next/link";
import { BackgroundGuide, guideMetadata } from "@/components/BackgroundGuide";

const title = "How to Remove a Background from an Image";
const intro = "Use this walkthrough to pick a good photo, remove the background, check the edges, and save the result with transparency or a solid backdrop.";

export const metadata = guideMetadata("how-to-remove-background-from-image", title, intro);

export default function Page() {
  return (
    <BackgroundGuide title={title} intro={intro}>
      <section className="mt-9">
        <h2>1. Choose a clear photo of the subject</h2>
        <p>Start with the sharpest original you have. Pick a photo with space between the subject and the background. If two products are touching or several people overlap, use a different photo or crop around the subject first.</p>
      </section>
      <section>
        <h2>2. Upload the image to remove its background</h2>
        <p>Open the <Link href="/remove-background-from-image">image background removal tool</Link> and upload the file. The editor shows the cutout when processing finishes. You can try this without creating an account.</p>
        <figure className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <img src="/silver-sports-car.jpg" alt="Original photo of a silver car with its surroundings" width={1024} height={1024} loading="lazy" className="aspect-square w-full rounded-xl border object-contain" />
            <p className="mt-2 text-sm font-medium">Original photo</p>
          </div>
          <div>
            <img src="/demos/silver-sports-car.webp" alt="Silver car cutout on a checkerboard showing where the original background was removed" width={512} height={512} loading="lazy" className="aspect-square w-full rounded-xl border bg-[url('/checkerboard.png')] object-contain" />
            <p className="mt-2 text-sm font-medium">Watermarked preview with the background removed</p>
          </div>
        </figure>
      </section>
      <section>
        <h2>3. Inspect the edges on white and black</h2>
        <p>Switch the preview to white and check for dark edges. Then switch to black and check for pale halos and missing details. Look inside openings, such as between parts of a handle, and around thin shapes such as hair or wires. If the edit cuts into the subject, try a brighter or sharper original.</p>
      </section>
      <section>
        <h2>4. Save a transparent or solid-background PNG</h2>
        <p>Choose <strong>Transparent background</strong> to use the cutout in a slide, graphic, or on another webpage. Choose white or black to include that color in the saved image. The free PNG preview includes a watermark. Removing the watermark uses one credit.</p>
      </section>
      <section>
        <h2>Why does my cutout still have a white box?</h2>
        <p>A preview app may display transparent pixels on white. Put the downloaded PNG on a brightly colored layer to test it. If a solid box stays visible, return to the editor, select transparency, and download the file again. Avoid converting it to JPG if you need the background to remain transparent.</p>
      </section>
      <section>
        <h2>Related tools</h2>
        <ul>
          <li><Link href="/blog/transparent-png-maker">Make a transparent PNG</Link></li>
          <li><Link href="/blog/remove-background-from-logo">Remove a logo background</Link></li>
          <li><Link href="/blog/white-background-product-photos">Give product photos a white background</Link></li>
        </ul>
      </section>
    </BackgroundGuide>
  );
}
