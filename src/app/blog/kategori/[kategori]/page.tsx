import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogIndex from "@/components/blog/BlogIndex";
import {
  BLOG_CATEGORIES,
  categoryLabel,
  isCategory,
} from "@/lib/blog/categories";
import { getPosts } from "@/lib/blog/queries";
import { absoluteUrl } from "@/lib/blog/site";

// harus angka langsung (Next.js tidak membaca konstanta dari file lain)
export const revalidate = 3600;

type Props = { params: Promise<{ kategori: string }> };

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ kategori: c.value }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kategori } = await params;
  if (!isCategory(kategori)) return {};
  const label = categoryLabel(kategori);
  const title = `${label} - Blog junktrip.id`;
  const description = `Artikel ${label.toLowerCase()} terbaru dari junktrip.id: tips, panduan, dan rekomendasi untuk perjalanan Anda.`;
  const url = absoluteUrl(`/blog/kategori/${kategori}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: "junktrip.id",
      locale: "id_ID",
    },
  };
}

export default async function BlogCategoryPage({ params }: Props) {
  const { kategori } = await params;
  if (!isCategory(kategori)) notFound();

  const label = categoryLabel(kategori);
  const posts = await getPosts(kategori);

  return (
    <BlogIndex
      posts={posts}
      activeCategory={kategori}
      title={`Artikel ${label}`}
      description={`Kumpulan artikel ${label.toLowerCase()} dari junktrip.id untuk membantu rencana perjalanan Anda.`}
    />
  );
}
