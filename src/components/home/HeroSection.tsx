import Hero from "./Hero";
import JsonLd from "@/components/seo/JsonLd";
import { getHero } from "@/lib/hero";
import { getSiteSettings } from "@/lib/site-settings";
import { businessJsonLd } from "@/lib/seo";

/**
 * Pembungkus server: mengambil data Hero dari Sanity lalu menampilkannya lewat <Hero />.
 * Di halaman beranda, ganti <Hero /> menjadi <HeroSection />.
 *
 * Sekalian menyisipkan data bisnis (JSON-LD) untuk Google. Komponen ini hanya dipakai
 * di beranda, jadi data bisnis hanya ada di sana.
 */
export default async function HeroSection() {
  const [data, settings] = await Promise.all([getHero(), getSiteSettings()]);
  return (
    <>
      <JsonLd data={businessJsonLd(settings)} />
      <Hero data={data} />
    </>
  );
}
