// app/blog/page.tsx
import Link from "next/link";
import { backgroundTopicSlugs, backgroundTopics } from "@/lib/backgroundTopics";

const blogPosts = [
  {
    slug: "transparent-png-maker",
    title: "Transparent PNG Maker",
    description: "Remove a photo background, export a PNG, and check that the background is really transparent.",
  },
  {
    slug: "how-to-remove-background-from-image",
    title: "How to Remove a Background from an Image",
    description: "A simple step-by-step guide to removing backgrounds online and downloading a transparent PNG in seconds.",
  },
  {
    slug: "best-background-remover-2025",
    title: "Best Background Remover Tools in 2026: Which One Fits Your Workflow?",
    description: "A practical guide to choosing the right background remover for product photos, logos, headshots, and quick one-off edits.",
  },
  {
    slug: "remove-bg-vs-photoroom-vs-remove-background-tech",
    title: "remove.bg vs Photoroom vs Remove-Background.Tech",
    description: "A clear comparison of speed, editing workflow, pricing, and who each tool is best for.",
  },
  {
    slug: "remove-background-tech-vs-remove-bg",
    title: "Remove-Background.Tech vs remove.bg",
    description: "Which tool is better for fast transparent PNGs, simple pricing, and everyday background removal?",
  },
  {
    slug: "remove-background-tech-vs-photoroom",
    title: "Remove-Background.Tech vs Photoroom",
    description: "A side-by-side look at one-click background removal versus a broader product-photo editing workflow.",
  },
  {
    slug: "remove-background-tech-vs-pixlr-background-remover",
    title: "Remove-Background.Tech vs Pixlr Background Remover",
    description: "Compare simplicity, image cleanup workflow, and who each tool works best for.",
  },
  {
    slug: "remove-background-product-photos-etsy-shopify",
    title: "How to Remove Backgrounds from Product Photos for Etsy and Shopify",
    description: "A practical guide for sellers who need cleaner product photos, white backgrounds, and faster listing prep.",
  },
  {
    slug: "remove-background-for-amazon-listings",
    title: "How to Remove Backgrounds for Amazon Product Listings",
    description: "A focused guide to cleaner product images, white backgrounds, and listing-ready photos for Amazon sellers.",
  },
  {
    slug: "white-background-product-photos",
    title: "Make a Product Photo Background White",
    description: "Preview a product cutout on pure white and download it as a PNG.",
  },
  {
    slug: "remove-background-without-photoshop",
    title: "How to Remove Backgrounds Without Photoshop",
    description: "The fastest way to get a clean transparent PNG without learning complex photo-editing software.",
  },
  {
    slug: "remove-background-from-logo",
    title: "Logo Background Remover",
    description: "Turn a logo into a transparent PNG for websites, merch, packaging, and social graphics.",
  },
  {
    slug: "remove-background-from-portrait-headshot",
    title: "How to Remove Backgrounds from Portraits and Headshots",
    description: "A cleaner way to prepare portraits and headshots for LinkedIn, websites, resumes, and profile graphics.",
  },
];

const sections = [
  {
    title: "Transparent PNGs and logos",
    slugs: ["transparent-png-maker", "remove-background-from-logo", "how-to-remove-background-from-image", "remove-background-without-photoshop", "remove-background-from-portrait-headshot"],
  },
  {
    title: "Product photos",
    slugs: ["white-background-product-photos", "remove-background-for-amazon-listings", "remove-background-product-photos-etsy-shopify"],
  },
  {
    title: "Tool comparisons",
    slugs: ["best-background-remover-2025", "remove-bg-vs-photoroom-vs-remove-background-tech", "remove-background-tech-vs-remove-bg", "remove-background-tech-vs-photoroom", "remove-background-tech-vs-pixlr-background-remover"],
  },
];

export const metadata = {
  title: "Background Removal Library | PNG, Logo, and Product Photo Guides",
  alternates: { canonical: "https://remove-background.tech/blog" },
  description:
    "Guides, tool comparisons, and practical tips for product photos, transparent PNGs, logos, and faster background removal workflows.",
};

export default function BlogIndex() {
  return (
    <>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-center">Background Removal Library</h1>
        <p className="text-xl text-gray-600 text-center mb-12">
          Tools and guides for transparent PNGs, logos, and product photos.
        </p>

        <section className="mb-10">
          <h2 className="mb-4 text-2xl font-semibold">Background removal tools</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {backgroundTopicSlugs.map(slug => (
              <Link key={slug} href={`/${slug}`}
                className="block rounded-xl border bg-white p-5 transition hover:border-blue-400 hover:shadow-md">
                <h3 className="mb-2 text-lg font-semibold">{backgroundTopics[slug].title}</h3>
                <p className="text-sm leading-6 text-gray-600">{backgroundTopics[slug].description}</p>
              </Link>
            ))}
          </div>
        </section>

        {sections.map(section => (
          <section key={section.title} className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">{section.title}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {section.slugs.map(slug => {
                const post = blogPosts.find(entry => entry.slug === slug);
                if (!post) return null;
                return (
                  <Link key={post.slug} href={`/blog/${post.slug}`}
                    className="block rounded-xl border bg-white p-5 transition hover:border-blue-400 hover:shadow-md">
                    <h3 className="mb-2 text-lg font-semibold">{post.title}</h3>
                    <p className="text-sm leading-6 text-gray-600">{post.description}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        <div className="text-center mt-16">
          <Link
            href="/"
            className="inline-block bg-black text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-gray-800"
          >
            Back to Remove Background Tool
          </Link>
        </div>
      </div>
    </>
  );
}
