import type { Metadata } from "next";
import BlogIndex from "@/components/blog/BlogIndex";
import { getPosts } from "@/lib/blog/queries";
import { absoluteUrl } from "@/lib/blog/site";

// harus angka langsung (Next.js tidak membaca konstanta dari file lain)
export const revalidate = 3600;

const TITLE = "Blog Wisata: Tips, Itinerary & Panduan Perjalanan | junktrip.id";
const DESCRIPTION =
  "Kumpulan artikel tips perjalanan, itinerary, dan panduan destinasi dari junktrip.id, lengkap dengan info paket wisata, sewa mobil, dan sewa motor.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl("/blog") },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/blog"),
    siteName: "junktrip.id",
    locale: "id_ID",
  },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <BlogIndex
      posts={posts}
      title="Blog Perjalanan"
      description="Tips, itinerary, dan panduan wisata untuk membantu Anda merencanakan liburan yang lebih mudah dan hemat."
    />
  );
}
