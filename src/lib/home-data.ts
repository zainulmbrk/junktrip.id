/**
 * Data untuk halaman beranda, diambil di SERVER (bukan di browser pengunjung),
 * sehingga langsung ada di HTML halaman: lebih cepat dan terbaca Google.
 * Di-cache 1 jam dan disegarkan otomatis saat data diubah lewat dashboard.
 *
 * Kalau Sanity gagal dijawab, error sengaja TIDAK ditelan: Next.js akan terus
 * menayangkan halaman lama yang sudah ada, bukan menyimpan halaman kosong.
 */
import { client } from "@/sanity/lib/client";
import type {
  AdvantageProps,
  FaqProps,
  ServiceProps,
  TestimonialProps,
  TourProps,
} from "@/lib/type";

const OPTS = { next: { revalidate: 3600 } } as const;

export const getServices = () =>
  client.fetch<ServiceProps[]>(
    `*[_type == "service"] | order(order asc) {
      _id, title, badge, description, linkUrl, iconName
    }`,
    {},
    OPTS,
  );

export const getAdvantages = () =>
  client.fetch<AdvantageProps[]>(
    `*[_type == "advantage"] | order(order asc) {
      _id, title, description, iconName
    }`,
    {},
    OPTS,
  );

export const getFeaturedTours = () =>
  client.fetch<TourProps[]>(
    `*[_type == "tour"] | order(_createdAt desc)[0...3] {
      _id, title, "slug": slug.current, badge, location, duration, price, rating, image
    }`,
    {},
    OPTS,
  );

export const getTestimonials = () =>
  client.fetch<TestimonialProps[]>(
    `*[_type == "testimonial"] | order(_createdAt desc)[0..5] {
      _id, name, role, review, rating, avatar
    }`,
    {},
    OPTS,
  );

export const getFaqs = () =>
  client.fetch<FaqProps[]>(
    `*[_type == "faq"] | order(order asc) {
      _id, question, answer
    }`,
    {},
    OPTS,
  );
