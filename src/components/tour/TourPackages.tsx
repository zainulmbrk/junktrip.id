import { getAllTours } from "@/lib/home-data";
import JsonLd from "@/components/seo/JsonLd";
import { toursJsonLd } from "@/lib/seo";
import TourPackagesView from "./TourPackagesView";

/** Pembungkus server: daftar paket diambil di server, tampilan & filter ada di TourPackagesView. */
export default async function TourPackages() {
  const tours = await getAllTours();
  return (
    <>
      <JsonLd data={toursJsonLd(tours)} />
      <TourPackagesView tours={tours} />
    </>
  );
}
