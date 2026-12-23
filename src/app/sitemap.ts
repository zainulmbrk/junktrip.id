import type { MetadataRoute } from "next";
import { client } from "@/sanity/lib/client";
import { BLOG_CATEGORIES } from "@/lib/blog/categories";
import { getAllPostSlugs } from "@/lib/blog/queries";
import { absoluteUrl } from "@/lib/blog/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/paket-wisata", priority: 0.9, changeFrequency: "weekly" },
    { path: "/sewa-mobil", priority: 0.9, changeFrequency: "weekly" },
    { path: "/sewa-motor", priority: 0.9, changeFrequency: "weekly" },
    { path: "/blog", priority: 0.8, changeFrequency: "daily" },
    { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.4, changeFrequency: "monthly" },
    { path: "/how-to-order", priority: 0.5, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  ].map(({ path, priority, changeFrequency }) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: changeFrequency as "weekly",
    priority,
  }));

  const posts = await getAllPostSlugs();
  const usedCategories = new Set(posts.map((p) => p.category));

  const categories: MetadataRoute.Sitemap = BLOG_CATEGORIES.filter((c) =>
    usedCategories.has(c.value),
  ).map((c) => ({
    url: absoluteUrl(`/blog/kategori/${c.value}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const articles: MetadataRoute.Sitemap = posts.map((p) => ({
    url: absoluteUrl(`/blog/${p.slug}`),
    lastModified: new Date(p.updated),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  let tours: MetadataRoute.Sitemap = [];
  try {
    const rows = await client.fetch<Array<{ slug: string; updated: string }>>(
      `*[_type == "tour" && defined(slug.current) && !(_id in path("drafts.**"))]{
        "slug": slug.current, "updated": _updatedAt
      }`,
      {},
      { next: { revalidate: 3600, tags: ["blog"] } },
    );
    tours = rows.map((t) => ({
      url: absoluteUrl(`/paket-wisata/${t.slug}`),
      lastModified: new Date(t.updated),
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch (e) {
    console.error("Sitemap: gagal mengambil paket wisata:", e);
  }

  return [...staticPages, ...tours, ...articles, ...categories];
}
