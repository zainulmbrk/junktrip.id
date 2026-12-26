import Hero from "./Hero";
import { getHero } from "@/lib/hero";

/**
 * Pembungkus server: mengambil data Hero dari Sanity lalu menampilkannya lewat <Hero />.
 * Di halaman beranda, ganti <Hero /> menjadi <HeroSection />.
 */
export default async function HeroSection() {
  const data = await getHero();
  return <Hero data={data} />;
}
