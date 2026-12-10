import Link from "next/link";
import { guideMetadata } from "@/components/BackgroundGuide";

const title = "Canva vs Photoroom After the remove.bg Move";
const description = "Compare Canva, Photoroom, and Remove-Background.Tech for transparent PNGs and product photos after the remove.bg move to Canva.";

export const metadata = guideMetadata("remove-bg-vs-photoroom-vs-remove-background-tech", title, description);

export default function Page() {
  return (
    <article className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl md:text-5xl font-bold mb-6">
        {title}
      </h1>

      <p className="text-xl text-gray-600 mb-8">
        The standalone remove.bg website moved to Canva on December 1, 2026. Compare Canva, Photoroom, and Remove-Background.Tech by what you need to do:
        make a transparent PNG, prepare a product photo, or continue editing in a design tool.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 my-10 text-center">
        <p className="text-2xl font-semibold mb-4">Need a fast one-click cutout right now?</p>
        <Link href="/" className="inline-block bg-black text-white px-10 py-5 rounded-xl text-xl font-bold">
          Try a Free Watermarked Preview
        </Link>
      </div>

      <h2 className="text-2xl font-bold mt-12 mb-4">Quick summary</h2>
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
              <td className="p-4">Individual cutouts and transparent PNGs</td>
              <td className="p-4">Try a cutout without creating an account</td>
              <td className="p-4">Free previews have a watermark. Clean PNGs use one credit.</td>
            </tr>
            <tr>
              <td className="p-4 font-semibold">Photoroom</td>
              <td className="p-4">Product-photo workflows</td>
              <td className="p-4">Broader ecommerce and staging toolset</td>
              <td className="p-4">Heavier workflow if you only want a transparent PNG</td>
            </tr>
            <tr>
              <td className="p-4 font-semibold">Canva Background Remover</td>
              <td className="p-4">Cutouts you plan to use in a design</td>
              <td className="p-4">Continue editing in Canva after removing the background</td>
              <td className="p-4">Canva requires sign-in before processing. Usage limits depend on the plan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-bold mt-12 mb-4">Which one should you choose?</h2>
      <p className="mb-4">
        If your main goal is to upload an image and get a clean transparent PNG in as few steps as possible, Remove-Background.Tech is the
        simplest fit. It is built around fast background removal rather than a larger editing workspace.
      </p>
      <p className="mb-4">
        If you need more of a product-photo workflow with additional editing options, batch-style ecommerce use cases, or broader visual
        merchandising tools, Photoroom may make more sense.
      </p>
      <p className="mb-4">
        Try Canva if you want to add text, graphics, or a layout after making a cutout.{" "}
        <a href="https://www.canva.com/help/ai-tools-pages/" className="underline">Canva explains how to download or continue editing</a>.
      </p>

      <h2 className="text-2xl font-bold mt-12 mb-4">Best use cases for Remove-Background.Tech</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li><Link href="/blog/transparent-png-maker" className="underline">Save a transparent PNG</Link> for a graphic or a banner.</li>
        <li><Link href="/blog/white-background-product-photos" className="underline">Put an item on a white background</Link> for a product listing.</li>
        <li><Link href="/blog/remove-background-from-logo" className="underline">Remove the background from a logo</Link> and check the lettering before downloading.</li>
      </ul>

      <h2 className="text-2xl font-bold mt-12 mb-4">Go deeper</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li><Link href="/blog/remove-background-tech-vs-remove-bg" className="underline">Find out what happened to remove.bg</Link></li>
        <li><Link href="/blog/remove-background-tech-vs-photoroom" className="underline">Read the direct Remove-Background.Tech vs Photoroom comparison</Link></li>
        <li><Link href="/blog/remove-background-for-amazon-listings" className="underline">See the Amazon listing workflow</Link></li>
        <li><Link href="/pricing" className="underline">Review pricing</Link></li>
      </ul>

      <div className="text-center my-16">
        <Link href="/" className="inline-block bg-black text-white px-10 py-5 rounded-xl text-xl font-bold">
          Preview Your Image
        </Link>
      </div>
    </article>
  );
}
