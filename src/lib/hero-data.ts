/** Tipe dan teks bawaan Hero. Tanpa import apa pun, aman dipakai di komponen client. */

export type HeroStat = { value: string; label: string };

export type HeroData = {
  badge: string;
  titleBefore: string;
  titleHighlight: string;
  description: string;
  backgroundUrl: string;
  backgroundAlt: string;
  stats: HeroStat[];
};

export const HERO_DEFAULT: HeroData = {
  badge: "Jelajahi Keindahan Indonesia",
  titleBefore: "Liburan Tanpa Ribet Bersama",
  titleHighlight: "junktrip.id",
  description:
    "Paket tour pilihan, rental mobil nyaman, hingga sewa motor harian. Semua kebutuhan tripmu ada di sini dengan proses booking cepat via WhatsApp.",
  backgroundUrl: "/assets/images/home/hero-bg.jpg",
  backgroundAlt: "junktrip.id travel background",
  stats: [
    { value: "50+", label: "Destinasi Tour" },
    { value: "100+", label: "Armada Ready" },
    { value: "24/7", label: "Layanan WA Admin" },
  ],
};
