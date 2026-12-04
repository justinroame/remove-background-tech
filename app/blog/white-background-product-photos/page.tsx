import BackgroundExample from "@/components/BackgroundExample";
import Link from "next/link";
import { BackgroundGuide, guideMetadata } from "@/components/BackgroundGuide";

const title = "Make a Product Photo Background White";
const intro = "Upload a product photo to remove its original background and preview the cutout on pure white. Download a watermarked PNG for free or use a credit for the clean image.";

export const metadata = guideMetadata("white-background-product-photos", "White Background Maker for Product Photos", intro);

export default function Page() {
  return (
    <BackgroundGuide title={title} intro={intro} uploadLabel="Upload Product Photo" white>
      <BackgroundExample image="trunwel-beard-soap" label="TRUNWEL beard soap before and after adding a white background" white
        before="Original TRUNWEL sandalwood beard soap product image on gray with a cast shadow"
        after="TRUNWEL beard soap cutout displayed on pure white with a preview watermark"
        note="This TRUNWEL sandalwood beard soap listing image started on gray. We removed the backdrop and cast shadow and placed the resulting cutout over white to show what the white editor setting does." />
      <section>
        <h2>How to put a product photo on a white background</h2>
        <ol>
          <li>Choose a sharp photo that shows the whole item. Leave some room around the edges.</li>
          <li>Upload it here. The editor opens with <strong>White background</strong> selected.</li>
          <li>Check edges, clear packaging, and any white parts of the item. Fine details are easiest to check against the black background first. Switch back to white before downloading.</li>
          <li>Download the watermarked preview or use a credit for the clean PNG on white.</li>
        </ol>
      </section>
      <section>
        <h2>White or transparent for a product photo?</h2>
        <p>Choose white when you want product photos to look consistent across a catalog. Choose transparency when you plan to reuse the cutout in an ad, banner, or design. This tool exports PNG. If your marketplace requires a different file format, convert the finished file before uploading it there.</p>
      </section>
      <section>
        <h2>Related guides</h2>
        <ul>
          <li><Link href="/white-background-remover">Remove a white background instead</Link></li>
          <li><Link href="/blog/remove-background-for-amazon-listings">Preparing Amazon listing photos</Link></li>
          <li><Link href="/blog/remove-background-product-photos-etsy-shopify">Preparing Etsy and Shopify product photos</Link></li>
          <li><Link href="/blog/transparent-png-maker">Make a transparent PNG instead</Link></li>
        </ul>
      </section>
    </BackgroundGuide>
  );
}
