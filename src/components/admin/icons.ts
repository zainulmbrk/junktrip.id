import {
  Bike,
  BadgeCheck,
  Car,
  Compass,
  FileText,
  HelpCircle,
  LayoutGrid,
  ListOrdered,
  MessageSquareQuote,
  Newspaper,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

/** Icon sidebar / kartu untuk tiap resource (kunci = ResourceDef.key). */
export const RESOURCE_ICONS: Record<string, LucideIcon> = {
  "paket-wisata": Compass,
  "sewa-mobil": Car,
  "sewa-motor": Bike,
  testimoni: MessageSquareQuote,
  layanan: LayoutGrid,
  keunggulan: BadgeCheck,
  faq: HelpCircle,
  "syarat-ketentuan": FileText,
  "cara-pemesanan": ListOrdered,
  blog: Newspaper,
  hero: Sparkles,
  "pengaturan-situs": Settings,
};
