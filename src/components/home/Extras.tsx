import { getFaqs, getTestimonials } from "@/lib/home-data";
import ExtrasView from "./ExtrasView";

/** Pembungkus server: ambil testimoni & FAQ di server, tampilan ada di ExtrasView. */
export default async function HomeExtras() {
  const [testimonials, faqs] = await Promise.all([
    getTestimonials(),
    getFaqs(),
  ]);
  return <ExtrasView testimonials={testimonials} faqs={faqs} />;
}
