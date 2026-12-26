import { getMotorbikes } from "@/lib/home-data";
import JsonLd from "@/components/seo/JsonLd";
import { vehiclesJsonLd } from "@/lib/seo";
import RentMotorbikeView from "./RentMotorbikeView";

/** Pembungkus server: daftar motor diambil di server, tampilan & filter ada di RentMotorbikeView. */
export default async function RentMotorbike() {
  const motors = await getMotorbikes();
  return (
    <>
      <JsonLd data={vehiclesJsonLd("/sewa-motor", "Sewa Motor", motors)} />
      <RentMotorbikeView motors={motors} />
    </>
  );
}
