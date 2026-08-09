import { Compass, Car, Bike, ShieldCheck, Tag, Clock, LucideIcon } from "lucide-react";

export interface ServiceItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  badge: string;
}

export interface FeatureItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

export const servicesData: ServiceItem[] = [
  {
    id: "paket-wisata",
    icon: Compass,
    title: "Paket Wisata",
    description: "Jelajahi destinasi impian mulai dari Open Trip hemat hingga Private Trip eksklusif.",
    href: "/paket-wisata",
    badge: "Populer",
  },
  {
    id: "sewa-mobil",
    icon: Car,
    title: "Sewa Mobil",
    description: "Pilihan armada bersih & terawat. Layanan Lepas Kunci atau dengan Driver berpengalaman.",
    href: "/sewa-mobil",
    badge: "Lengkap",
  },
  {
    id: "sewa-motor",
    icon: Bike,
    title: "Sewa Motor",
    description: "Solusi jalan-jalan praktis dan bebas macet. Antar-jemput gratis di lokasi strategis.",
    href: "/sewa-motor",
    badge: "Praktis",
  },
];

export const featuresData: FeatureItem[] = [
  {
    id: "aman-cepat",
    icon: ShieldCheck,
    title: "Transaksi Aman & Cepat",
    description: "Pemesanan langsung via WhatsApp Admin yang responsif tanpa ribet.",
  },
  {
    id: "harga-transparan",
    icon: Tag,
    title: "Harga Jujur & Transparan",
    description: "Tidak ada biaya tersembunyi. Semua harga tertera jelas di katalog.",
  },
  {
    id: "layanan-24-7",
    icon: Clock,
    title: "Layanan 24/7",
    description: "Tim kami siap membantu kebutuhan perjalanan Anda kapan saja.",
  },
];