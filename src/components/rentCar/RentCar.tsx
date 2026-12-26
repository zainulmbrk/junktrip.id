import { getCars } from "@/lib/home-data";
import JsonLd from "@/components/seo/JsonLd";
import { vehiclesJsonLd } from "@/lib/seo";
import RentCarView from "./RentCarView";

/** Pembungkus server: daftar mobil diambil di server, tampilan & filter ada di RentCarView. */
export default async function RentCar() {
  const cars = await getCars();
  return (
    <>
      <JsonLd data={vehiclesJsonLd("/sewa-mobil", "Sewa Mobil", cars)} />
      <RentCarView cars={cars} />
    </>
  );
}
