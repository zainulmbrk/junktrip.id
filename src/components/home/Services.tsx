import { getAdvantages, getServices } from "@/lib/home-data";
import ServicesView from "./ServicesView";

/** Pembungkus server: ambil data di server, tampilan ada di ServicesView. */
export default async function Services() {
  const [services, advantages] = await Promise.all([
    getServices(),
    getAdvantages(),
  ]);
  return <ServicesView services={services} advantages={advantages} />;
}
