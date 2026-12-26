import type { Metadata } from "next";
import { urlFor } from "@/sanity/lib/client";
import { SITE_NAME, absoluteUrl } from "@/lib/blog/site";
import type { SiteSettings } from "@/lib/site-settings-data";

/** Teks pendek untuk deskripsi Google: rapikan spasi, potong di batas kata. */
export function truncate(text: string | undefined | null, max = 155): string {
  const s = (text ?? "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

/* ------------------------------------------------------------------ */
/* Halaman katalog (daftar). Ubah teks di bawah bila ingin disesuaikan. */
/* ------------------------------------------------------------------ */

const CATALOG = {
  "paket-wisata": {
    path: "/paket-wisata",
    title: `Paket Wisata Populer | ${SITE_NAME}`,
    description:
      "Pilih paket wisata open trip dan private trip dengan itinerary jelas, harga transparan, dan pemesanan cepat lewat WhatsApp.",
  },
  "sewa-mobil": {
    path: "/sewa-mobil",
    title: `Sewa Mobil Lepas Kunci & Dengan Driver | ${SITE_NAME}`,
    description:
      "Sewa mobil harian matic dan manual, lepas kunci atau dengan driver. Armada terawat, harga jelas, pesan mudah lewat WhatsApp.",
  },
  "sewa-motor": {
    path: "/sewa-motor",
    title: `Sewa Motor Harian Murah | ${SITE_NAME}`,
    description:
      "Sewa motor harian: matic, big scooter, hingga trail. Unit terawat, harga jelas, pesan mudah lewat WhatsApp.",
  },
} as const;

export type CatalogKey = keyof typeof CATALOG;

export function catalogMetadata(key: CatalogKey): Metadata {
  const c = CATALOG[key];
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: absoluteUrl(c.path) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "id_ID",
      url: absoluteUrl(c.path),
      title: c.title,
      description: c.description,
    },
    twitter: { card: "summary_large_image", title: c.title, description: c.description },
  };
}

/* ------------------------------------------------------------------ */
/* Halaman detail paket wisata                                         */
/* ------------------------------------------------------------------ */

export interface TourSeoSource {
  title: string;
  slug: string;
  location?: string;
  duration?: string;
  price?: number;
  description?: string;
  image?: any;
  seoTitle?: string;
  seoDescription?: string;
}

export function tourImageUrl(image: any, width = 1200): string | undefined {
  if (!image) return undefined;
  if (typeof image === "string") return image;
  try {
    return urlFor(image).width(width).height(Math.round(width * 0.525)).fit("crop").url();
  } catch {
    return undefined;
  }
}

export function tourMetadata(t: TourSeoSource): Metadata {
  const title = t.seoTitle?.trim() || `${t.title} | ${SITE_NAME}`;
  const fallback = [t.title, t.duration, t.location].filter(Boolean).join(" · ");
  const description =
    truncate(t.seoDescription) ||
    truncate(t.description) ||
    `${fallback}. Pesan mudah lewat WhatsApp di ${SITE_NAME}.`;
  const path = `/paket-wisata/${t.slug}`;
  const img = tourImageUrl(t.image);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "id_ID",
      url: absoluteUrl(path),
      title,
      description,
      images: img ? [{ url: img, width: 1200, height: 630, alt: t.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: img ? [img] : undefined,
    },
  };
}

const ORG = { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") };

export function tourJsonLd(t: TourSeoSource & { itinerary?: Array<{ day?: string; title?: string }> }) {
  const url = absoluteUrl(`/paket-wisata/${t.slug}`);
  const img = tourImageUrl(t.image, 1200);
  const trip: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: t.title,
    description: truncate(t.seoDescription || t.description, 300) || undefined,
    url,
    image: img ? [img] : undefined,
    provider: ORG,
  };
  if (t.itinerary?.length) {
    trip.itinerary = {
      "@type": "ItemList",
      itemListElement: t.itinerary.map((d, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: [d.day, d.title].filter(Boolean).join(" - "),
      })),
    };
  }
  if (typeof t.price === "number" && t.price > 0) {
    trip.offers = {
      "@type": "Offer",
      price: t.price,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url,
    };
  }
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Paket Wisata", item: absoluteUrl("/paket-wisata") },
      { "@type": "ListItem", position: 3, name: t.title, item: url },
    ],
  };
  return [trip, breadcrumb];
}

/* ------------------------------------------------------------------ */
/* Daftar di halaman katalog (ItemList)                                */
/* ------------------------------------------------------------------ */

const AVAILABILITY_URL: Record<string, string> = {
  disewa: "https://schema.org/OutOfStock",
  perawatan: "https://schema.org/OutOfStock",
};

export function vehiclesJsonLd(
  path: "/sewa-mobil" | "/sewa-motor",
  name: string,
  items: Array<{
    title: string;
    brand?: string;
    pricePerDay: number;
    image?: any;
    features?: string[];
    availability?: string;
  }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: v.title,
        brand: v.brand ? { "@type": "Brand", name: v.brand } : undefined,
        image: tourImageUrl(v.image, 800),
        description: truncate(
          [v.title, ...(v.features ?? [])].filter(Boolean).join(", "),
          200,
        ),
        offers: {
          "@type": "Offer",
          price: v.pricePerDay,
          priceCurrency: "IDR",
          availability:
            AVAILABILITY_URL[v.availability ?? ""] ?? "https://schema.org/InStock",
          url: absoluteUrl(path),
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: v.pricePerDay,
            priceCurrency: "IDR",
            referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "DAY" },
          },
        },
      },
    })),
  };
}

export function toursJsonLd(
  items: Array<{ title: string; slug?: string | { current: string } }>,
) {
  const slugOf = (s?: string | { current: string }) =>
    typeof s === "string" ? s : s?.current;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Paket Wisata",
    itemListElement: items
      .filter((t) => slugOf(t.slug))
      .map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.title,
        url: absoluteUrl(`/paket-wisata/${slugOf(t.slug)}`),
      })),
  };
}

/* ------------------------------------------------------------------ */
/* Data bisnis (beranda): membantu Google mengenali junktrip.id         */
/* sebagai biro perjalanan lokal. Diambil dari Dashboard > Pengaturan    */
/* Situs, jadi ikut berubah kalau alamat/kontak diganti.                */
/* ------------------------------------------------------------------ */

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function businessJsonLd(s: SiteSettings) {
  const address = s.address.trim();
  const postal = /\b(\d{5})\b/.exec(address)?.[1];
  const city = /\b(Kota|Kabupaten|Kab\.)\s+([A-Za-z ]+?)(?:,|\s+Nusa|\s+\d{5}|$)/.exec(address);

  const sameAs = [s.instagramUrl, s.facebookUrl].filter((u) => /^https?:\/\//.test(u));

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${absoluteUrl("/")}#business`,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description:
      "Paket wisata, sewa mobil, dan sewa motor dengan pemesanan cepat lewat WhatsApp.",
    telephone: s.whatsappNumber ? `+${s.whatsappNumber}` : undefined,
    email: s.email || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };

  if (address) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: address,
      addressLocality: city ? `${city[1] === "Kota" ? "Kota" : "Kabupaten"} ${city[2].trim()}` : undefined,
      postalCode: postal,
      addressCountry: "ID",
    };
  }

  // Hanya diisi bila teks jam layanan menyebut 24 jam (teks bebas tidak bisa ditebak).
  if (/24\s*jam/i.test(s.serviceHours)) {
    data.openingHoursSpecification = {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAYS,
      opens: "00:00",
      closes: "23:59",
    };
  }
  return data;
}
