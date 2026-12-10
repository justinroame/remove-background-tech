import Link from "next/link";
import { guideMetadata } from "@/components/BackgroundGuide";

const title = "A remove.bg Alternative for Transparent PNGs";
const description = "Find out what changed when remove.bg moved to Canva and try a free watermarked preview. Download a clean PNG with one-time credits.";

export const metadata = guideMetadata("remove-background-tech-vs-remove-bg", title, description);

export default function Page() {
  return (
    <article className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl md:text-5xl font-bold mb-6">
        {title}
      </h1>

      <p className="text-xl text-gray-600 mb-8">
        On December 1, 2026, the standalone remove.bg website closed and started sending visitors to Canva’s background remover.
        Remove-Background.Tech lets you preview your own cutout without an account. Save a free watermarked PNG, or use one credit for a PNG without the watermark.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 my-10 text-center">
        <p className="text-2xl font-semibold mb-4">Need a transparent PNG in a few clicks?</p>
        <Link href="/" className="inline-block bg-black text-white px-10 py-5 rounded-xl text-xl font-bold">
          Try a Free Watermarked Preview
        </Link>
      </div>

      <h2 className="text-2xl font-bold mt-12 mb-4">Quick take</h2>
      <div className="overflow-x-auto my-8">
        <table className="w-full border-collapse text-left text-sm md:text-base">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 font-bold">Tool</th>
              <th className="p-4">Best for</th>
              <th className="p-4">Strength</th>
              <th className="p-4">Tradeoff</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-4 font-semibold">Remove-Background.Tech</td>
              <td className="p-4">Individual product photos, logos, and cutouts</td>
              <td className="p-4">Preview a photo without creating an account</td>
              <td className="p-4">Free downloads have a watermark. The <Link href="/pricing" className="underline">starter pack</Link> is $3 for five clean PNGs.</td>
            </tr>
            <tr>
              <td className="p-4 font-semibold">Canva Background Remover</td>
              <td className="p-4">Using a cutout in a larger design</td>
              <td className="p-4">Continue editing with Canva’s design tools</td>
              <td className="p-4">Canva requires sign-in before processing. Usage limits depend on the plan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-bold mt-12 mb-4">Try it on your own image</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Use the <Link href="/blog/transparent-png-maker" className="underline">transparent PNG maker</Link> to check the edges of a cutout against light and dark colors.</li>
        <li><Link href="/blog/white-background-product-photos" className="underline">Put a product photo on a white background</Link> and compare it with the original.</li>
        <li><Link href="/blog/remove-background-from-logo" className="underline">Make a logo transparent</Link> and check that fine lettering and distress patterns survive the cutout.</li>
      </ul>

      <h2 className="text-2xl font-bold mt-12 mb-4">Where did remove.bg go?</h2>
      <p className="mb-4">
        <a href="https://www.remove.bg/" className="underline">The old remove.bg homepage</a> now opens Canva’s tool.{" "}
        <a href="https://www.canva.com/help/ai-tools-pages/" className="underline">Canva’s help guide</a> explains how to sign in, remove the background, and download or continue editing the result.
      </p>

      <h2 className="text-2xl font-bold mt-12 mb-4">Related comparisons and guides</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li><Link href="/blog/remove-background-tech-vs-photoroom" className="underline">Remove-Background.Tech vs Photoroom</Link></li>
        <li><Link href="/blog/remove-bg-vs-photoroom-vs-remove-background-tech" className="underline">remove.bg vs Photoroom vs Remove-Background.Tech</Link></li>
        <li><Link href="/blog/remove-background-without-photoshop" className="underline">How to remove backgrounds without Photoshop</Link></li>
        <li><Link href="/pricing" className="underline">View pricing</Link></li>
      </ul>

      <div className="text-center my-16">
        <Link href="/" className="inline-block bg-black text-white px-10 py-5 rounded-xl text-xl font-bold">
          Preview Your Image
        </Link>
      </div>
    </article>
  );
}
