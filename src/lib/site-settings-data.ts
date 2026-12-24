/**
 * Tipe, nilai bawaan, dan helper nomor WhatsApp.
 * Tanpa import apa pun, jadi aman dipakai di server, browser, dan dashboard.
 */

export type SiteSettings = {
  whatsappNumber: string; // format internasional tanpa +, mis. 6287839761812
  email: string;
  address: string;
  serviceHours: string;
  instagramUrl: string;
  facebookUrl: string;
};

/** Tampilan lama sebelum Pengaturan Situs ada (dipakai kalau belum pernah disimpan). */
export const SITE_DEFAULT: SiteSettings = {
  whatsappNumber: "6287839761812",
  email: "service.junktrip@gmail.com",
  address:
    "Jl. Dakota, Rembiga, Kec. Selaparang, Kota Mataram, Nusa Tenggara Bar. 83126",
  serviceHours: "Senin - Minggu: 24 Jam Nonstop",
  instagramUrl: "https://www.instagram.com/farajullah/",
  facebookUrl: "",
};

/**
 * Ubah nomor telepon Indonesia apa pun ke format wa.me (62…, hanya angka).
 *   0878-3976-1812 / +62 878 3976 1812 / 878…  ->  6287839761812
 * Mengembalikan "" kalau tidak masuk akal (kurang dari 9 atau lebih dari 15 digit).
 */
export function toWaNumber(raw: string): string {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d.length >= 9 && d.length <= 15 ? d : "";
}
