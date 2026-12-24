/**
 * Pengaturan situs (kontak & sosial media), diambil di server.
 * Diatur lewat Dashboard → Pengaturan Situs. Belum pernah disimpan = tampilan lama.
 */
import { client } from "@/sanity/lib/client";
import { SITE_DEFAULT, toWaNumber, type SiteSettings } from "./site-settings-data";

export type { SiteSettings };
export { SITE_DEFAULT };

type Raw = Partial<Record<keyof SiteSettings, string>> | null;

const QUERY = `*[_id == "siteSettings"][0]{
  whatsappNumber, email, address, serviceHours, instagramUrl, facebookUrl
}`;

const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function getSiteSettings(): Promise<SiteSettings> {
  let raw: Raw = null;
  try {
    raw = await client.fetch<Raw>(QUERY, {}, { next: { revalidate: 3600 } });
  } catch (e) {
    console.error("Gagal memuat Pengaturan Situs, memakai nilai bawaan:", e);
    return SITE_DEFAULT;
  }
  if (!raw) return SITE_DEFAULT;

  return {
    // nomor wajib ada; kalau rusak, jatuh ke nomor bawaan
    whatsappNumber:
      toWaNumber(clean(raw.whatsappNumber)) || SITE_DEFAULT.whatsappNumber,
    // sisanya: kosong = disembunyikan
    email: clean(raw.email),
    address: clean(raw.address),
    serviceHours: clean(raw.serviceHours),
    instagramUrl: clean(raw.instagramUrl),
    facebookUrl: clean(raw.facebookUrl),
  };
}
