import { notFound } from "next/navigation";
import { TOUR_PACKAGES } from "@/data/dummy-data";
import TourDetailClient from "@/components/tour/TourDetail";

interface TourDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const { slug } = await params;
  const tour = TOUR_PACKAGES.find((p) => p.slug === slug);

  if (!tour) {
    notFound();
  }

  return <TourDetailClient tour={tour} />;
}
