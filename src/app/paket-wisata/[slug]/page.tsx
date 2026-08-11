import { notFound } from "next/navigation";
import { client } from "@/sanity/lib/client";
import TourDetailClient from "@/components/tour/TourDetail";

interface TourDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const { slug } = await params;

  const query = `*[_type == "tour" && slug.current == $slug][0] {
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
    itinerary
  }`;

  const tour = await client.fetch(query, { slug });

  if (!tour) {
    notFound();
  }

  return <TourDetailClient tour={tour} />;
}