import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { client } from "@/sanity/lib/client";
import TourDetailClient from "@/components/tour/TourDetail";
import JsonLd from "@/components/seo/JsonLd";
import { tourJsonLd, tourMetadata } from "@/lib/seo";

export const revalidate = 3600;

interface TourDetailPageProps {
  params: Promise<{ slug: string }>;
}

const QUERY = `*[_type == "tour" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  badge,
  location,
  duration,
  price,
  rating,
  image,
  description,
  highlights,
  includes,
  excludes,
  gallery,
  priceTable,
  itinerary,
  seoTitle,
  seoDescription
}`;

// cache(): metadata dan halaman memakai satu kali pengambilan data yang sama.
const getTour = cache((slug: string) =>
  client.fetch(QUERY, { slug }, { next: { revalidate: 3600 } }),
);

export async function generateStaticParams() {
  try {
    const rows = await client.fetch<Array<{ slug: string }>>(
      `*[_type == "tour" && defined(slug.current)]{ "slug": slug.current }`,
      {},
      { next: { revalidate: 3600 } },
    );
    return rows.map((r) => ({ slug: r.slug }));
  } catch {
    return []; // paket baru tetap dibuat saat pertama dibuka
  }
}

export async function generateMetadata({
  params,
}: TourDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getTour(slug);
  if (!tour) return { title: "Paket tidak ditemukan", robots: { index: false } };
  return tourMetadata(tour);
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const { slug } = await params;
  const tour = await getTour(slug);

  if (!tour) {
    notFound();
  }

  return (
    <>
      <JsonLd data={tourJsonLd(tour)} />
      <TourDetailClient tour={tour} />
    </>
  );
}
