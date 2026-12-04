import type { MetadataRoute } from "next";
import { backgroundTopicSlugs } from "@/lib/backgroundTopics";

const baseUrl = "https://remove-background.tech";
const lastModified = new Date("2026-04-02T00:00:00.000Z");
const libraryUpdated = new Date("2026-12-04T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${baseUrl}/`,
      lastModified: libraryUpdated,
      changeFrequency: "daily",
      priority: 1,
    },
    ...backgroundTopicSlugs.map(slug => ({
      url: `${baseUrl}/${slug}`,
      lastModified: libraryUpdated,
    })),
    {
      url: `${baseUrl}/editor`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/legal`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: libraryUpdated,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog/transparent-png-maker`,
      lastModified: libraryUpdated,
    },
    {
      url: `${baseUrl}/blog/how-to-remove-background-from-image`,
      lastModified: libraryUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/best-background-remover-2025`,
      lastModified: libraryUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-bg-vs-photoroom-vs-remove-background-tech`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-product-photos-etsy-shopify`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-from-logo`,
      lastModified: libraryUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-from-portrait-headshot`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-tech-vs-remove-bg`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-tech-vs-photoroom`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-tech-vs-pixlr-background-remover`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-for-amazon-listings`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/white-background-product-photos`,
      lastModified: libraryUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/remove-background-without-photoshop`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
