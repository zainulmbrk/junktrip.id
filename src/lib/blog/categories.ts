/**
 * Daftar kategori blog. Dipakai bersama oleh dashboard (pilihan kategori)
 * dan website (filter + halaman kategori). Aman dipakai di server maupun client.
 *
 * Mau menambah kategori? Tambahkan satu baris di sini. "value" dipakai di URL
 * (/blog/kategori/<value>), jadi pakai huruf kecil dan tanda hubung, dan jangan
 * diubah setelah ada artikel yang memakainya.
 */
export const BLOG_CATEGORIES = [
  { value: "itinerary", label: "Itinerary" },
  { value: "destinasi", label: "Destinasi" },
  { value: "tips-perjalanan", label: "Tips Perjalanan" },
  { value: "kuliner", label: "Kuliner" },
  { value: "transportasi", label: "Transportasi" },
] as const;

export type BlogCategoryValue = (typeof BLOG_CATEGORIES)[number]["value"];

export const categoryLabel = (value?: string | null): string =>
  BLOG_CATEGORIES.find((c) => c.value === value)?.label ?? "";

export const isCategory = (value: string): value is BlogCategoryValue =>
  BLOG_CATEGORIES.some((c) => c.value === value);
