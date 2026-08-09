"use client";

import Image from "next/image";
import Link from "next/link";
import { TourPackage } from "@/data/dummy-data";
import { createWhatsAppLink } from "@/lib/whatsapp";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Star,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  CalendarDays,
} from "lucide-react";

interface TourDetailProps {
  tour: TourPackage;
}

export default function TourDetail({ tour }: TourDetailProps) {
  const adminPhone = "6281234567890";
  const waUrl = createWhatsAppLink({
    phone: adminPhone,
    category: "Paket Wisata",
    title: tour.title,
    price: `Rp ${tour.price.toLocaleString("id-ID")}`,
  });

  return (
    <main className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumbs */}
        <Link
          href="/paket-wisata"
          className="inline-flex items-center gap-2 text-sm font-bold text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Paket</span>
        </Link>

        {/* Main Grid (Left: Image & Detail, Right: Booking Card Sticky) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (INFORMATION DETAIL) */}
          <div className="lg:col-span-7 space-y-10">
            {/* GAMBAR UTAMA */}
            <div className="relative h-72 sm:h-[420px] w-full rounded-3xl overflow-hidden border border-muted shadow-sm">
              <Image
                src={tour.image}
                alt={tour.title}
                fill
                priority
                className="object-cover"
              />
              {tour.badge && (
                <span className="absolute top-4 left-4 px-3.5 py-1.5 bg-accent text-primary text-xs font-bold rounded-full shadow-md">
                  {tour.badge}
                </span>
              )}
            </div>

            {/* DESKRIPSI UTAMA */}
            {tour.description && (
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-primary">
                  Tentang Paket Wisata Ini
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  {tour.description}
                </p>
              </div>
            )}

            {/* HIGHLIGHTS / DAYA TARIK */}
            {tour.highlights && tour.highlights.length > 0 && (
              <div className="space-y-4 bg-muted/20 border border-muted p-6 rounded-3xl">
                <div className="flex items-center gap-2 text-primary font-bold text-lg">
                  <Sparkles className="w-5 h-5 text-accent" />
                  <h3>Daya Tarik Utama</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tour.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-primary/80"
                    >
                      <div className="w-2 h-2 rounded-full bg-secondary mt-2 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INCLUDES & EXCLUDES */}
            {(tour.includes || tour.excludes) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Termasuk (Includes) */}
                {tour.includes && (
                  <div className="space-y-3 border border-muted p-5 rounded-3xl bg-background">
                    <h3 className="text-base font-bold text-primary flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      Sudah Termasuk
                    </h3>
                    <ul className="space-y-2">
                      {tour.includes.map((inc, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-primary/80"
                        >
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tidak Termasuk (Excludes) */}
                {tour.excludes && (
                  <div className="space-y-3 border border-muted p-5 rounded-3xl bg-background">
                    <h3 className="text-base font-bold text-primary flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-rose-500" />
                      Belum Termasuk
                    </h3>
                    <ul className="space-y-2">
                      {tour.excludes.map((exc, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          <span className="text-rose-500 font-bold">•</span>
                          <span>{exc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* RENCANA PERJALANAN (ITINERARY) */}
            {tour.itinerary && tour.itinerary.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold text-lg">
                  <CalendarDays className="w-5 h-5 text-secondary" />
                  <h3>Rencana Perjalanan (Itinerary)</h3>
                </div>
                <div className="space-y-4 border-l-2 border-muted pl-4 ml-2">
                  {tour.itinerary.map((itin, idx) => (
                    <div key={idx} className="relative space-y-1">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-secondary border-2 border-background" />
                      <span className="text-xs font-bold text-secondary uppercase tracking-wider">
                        {itin.day}
                      </span>
                      <h4 className="text-sm font-bold text-primary">
                        {itin.title}
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {itin.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (BOOKING CARD STICKY) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-muted/20 border border-muted p-6 rounded-3xl space-y-6 shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-secondary">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{tour.location}</span>
                </div>
                <h1 className="text-2xl font-extrabold text-primary leading-tight">
                  {tour.title}
                </h1>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground border-y border-muted py-3">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-secondary" />
                  <span>{tour.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-primary font-bold">{tour.rating}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">
                  Mulai Dari
                </span>
                <p className="text-3xl font-extrabold text-primary">
                  Rp {tour.price.toLocaleString("id-ID")}
                  <span className="text-xs text-muted-foreground font-normal">
                    {" "}
                    /pax
                  </span>
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-muted">
                {[
                  "Konfirmasi Instan via WA",
                  "Layanan Pelanggan 24/7",
                  "Tanpa Biaya Tersembunyi",
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs font-medium text-primary/80"
                  >
                    <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-accent hover:bg-accent-hover text-primary font-bold text-sm rounded-2xl transition-all shadow-md active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Pesan via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
