/**
 * Query Sanity untuk halaman blog (dipakai server component).
 * Hanya artikel berstatus "published" yang tampil di website.
 * Halaman di-cache per jam dan otomatis diperbarui saat artikel disimpan di dashboard.
 */
import { client } from "@/sanity/lib/client";

export const BLOG_REVALIDATE = 3600;

export type BlogCardData = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  category?: string;
  coverImage?: any;
  coverAlt?: string;
  publishedAt?: string;
  author?: string;
};

export type BlogPostData = BlogCardData & {
  body: string;
  seoTitle?: string;
  seoDescription?: string;
  _createdAt: string;
  _updatedAt: string;
};

const LIVE = `_type == "post" && status == "published" && defined(slug.current) && !(_id in path("drafts.**"))`;

const CARD = `{
  _id,
  title,
  "slug": slug.current,
  excerpt,
  category,
  coverImage,
  coverAlt,
  publishedAt,
  author
}`;

const FULL = `{
  _id,
  title,
  "slug": slug.current,
  excerpt,
  category,
  coverImage,
  coverAlt,
  publishedAt,
  author,
  body,
  seoTitle,
  seoDescription,
  _createdAt,
  _updatedAt
}`;

const OPTS = { next: { revalidate: BLOG_REVALIDATE, tags: ["blog"] } };

export async function getPosts(category?: string, limit = 60) {
  try {
    return await client.fetch<BlogCardData[]>(
      `*[${LIVE}${category ? " && category == $category" : ""}]
        | order(publishedAt desc, _createdAt desc)[0...$limit] ${CARD}`,
      { category: category ?? "", limit },
      OPTS,
    );
  } catch (e) {
    console.error("Gagal mengambil daftar artikel:", e);
    return [];
  }
}

export async function getPost(slug: string) {
  try {
    return await client.fetch<BlogPostData | null>(
      `*[${LIVE} && slug.current == $slug][0] ${FULL}`,
      { slug },
      OPTS,
    );
  } catch (e) {
    console.error("Gagal mengambil artikel:", e);
    return null;
  }
}

/** Artikel terkait: kategori yang sama dulu, sisanya dilengkapi artikel terbaru. */
export async function getRelatedPosts(
  slug: string,
  category?: string,
  count = 3,
) {
  try {
    const latest = await client.fetch<BlogCardData[]>(
      `*[${LIVE} && slug.current != $slug]
        | order(publishedAt desc, _createdAt desc)[0...24] ${CARD}`,
      { slug },
      OPTS,
    );
    const same = latest.filter((p) => category && p.category === category);
    const rest = latest.filter((p) => !same.includes(p));
    return [...same, ...rest].slice(0, count);
  } catch (e) {
    console.error("Gagal mengambil artikel terkait:", e);
    return [];
  }
}

/** Untuk sitemap dan generateStaticParams. */
export async function getAllPostSlugs() {
  try {
    return await client.fetch<
      Array<{ slug: string; category?: string; updated: string }>
    >(
      `*[${LIVE}] | order(publishedAt desc) {
        "slug": slug.current, category, "updated": _updatedAt
      }`,
      {},
      OPTS,
    );
  } catch (e) {
    console.error("Gagal mengambil daftar slug artikel:", e);
    return [];
  }
}
