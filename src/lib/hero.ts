/**
 * Data Hero beranda (judul, deskripsi, angka statistik, gambar latar).
 * Diisi lewat Dashboard → Hero Beranda. Kalau belum pernah diisi, memakai teks bawaan
 * di bawah (sama dengan tampilan sebelum fitur ini ada).
 */
import { client, urlFor } from "@/sanity/lib/client";
import { HERO_DEFAULT, type HeroData, type HeroStat } from "./hero-data";

export { HERO_DEFAULT };
export type { HeroData, HeroStat };

type RawHero = {
  badge?: string;
  titleBefore?: string;
  titleHighlight?: string;
  description?: string;
  backgroundImage?: { asset?: { _ref?: string } } | null;
  backgroundAlt?: string;
  stat1Value?: string;
  stat1Label?: string;
  stat2Value?: string;
  stat2Label?: string;
  stat3Value?: string;
  stat3Label?: string;
} | null;

const QUERY = `*[_id == "heroSection"][0]{
  badge, titleBefore, titleHighlight, description,
  backgroundImage, backgroundAlt,
  stat1Value, stat1Label, stat2Value, stat2Label, stat3Value, stat3Label
}`;

const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Gabungkan data dari Sanity dengan teks bawaan. Tidak pernah melempar error. */
export async function getHero(): Promise<HeroData> {
  let raw: RawHero = null;
  try {
    raw = await client.fetch<RawHero>(QUERY, {}, { next: { revalidate: 3600 } });
  } catch (e) {
    console.error("Gagal memuat Hero dari Sanity, memakai tampilan bawaan:", e);
    return HERO_DEFAULT;
  }
  // Belum pernah disimpan dari dashboard
  if (!raw) return HERO_DEFAULT;

  const stats: HeroStat[] = [
    { value: clean(raw.stat1Value), label: clean(raw.stat1Label) },
    { value: clean(raw.stat2Value), label: clean(raw.stat2Label) },
    { value: clean(raw.stat3Value), label: clean(raw.stat3Label) },
  ].filter((s) => s.value && s.label);

  let backgroundUrl = HERO_DEFAULT.backgroundUrl;
  if (raw.backgroundImage?.asset?._ref) {
    try {
      backgroundUrl = urlFor(raw.backgroundImage)
        .width(1920)
        .fit("max")
        .auto("format")
        .quality(80)
        .url();
    } catch {
      /* pakai gambar bawaan */
    }
  }

  return {
    // Judul & deskripsi wajib diisi di dashboard; kalau entah bagaimana kosong, pakai bawaan.
    badge: clean(raw.badge),
    titleBefore: clean(raw.titleBefore) || HERO_DEFAULT.titleBefore,
    titleHighlight: clean(raw.titleHighlight),
    description: clean(raw.description) || HERO_DEFAULT.description,
    backgroundUrl,
    backgroundAlt: clean(raw.backgroundAlt) || HERO_DEFAULT.backgroundAlt,
    stats,
  };
}
