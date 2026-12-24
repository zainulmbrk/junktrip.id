"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TourProps } from "@/lib/type";
import { urlFor } from "@/sanity/lib/client";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import {
  MapPinIcon,
  ClockIcon,
  StarIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  CheckCircle2Icon,
  XCircleIcon,
  SparklesIcon,
  CalendarDaysIcon,
  CameraIcon,
  TableIcon,
  UsersIcon,
  ChevronDownIcon,
  HomeIcon,
  ChevronRightIcon,
} from "lucide-react";

interface TourDetailProps {
  tour: TourProps;
}

export default function TourDetail({ tour }: TourDetailProps) {
  // State for choosing packet
  const categories = tour.priceTable?.categories || [];
  const rows = tour.priceTable?.rows || [];

  const [selectedCategoryIdx, setSelectedCategoryIdx] = useState<number>(0);
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(0);

  // price dropdown
  const activeCategory = categories[selectedCategoryIdx] || "";
  const activePaxRange = rows[selectedRowIdx]?.paxRange || "";
  const activePrice =
    rows[selectedRowIdx]?.prices?.[selectedCategoryIdx] ?? tour.price;

  // Custom WA as chosen packet
  const waMessageTitle = activeCategory
    ? `${tour.title} (${activeCategory} - ${activePaxRange})`
    : tour.title;

  const waUrl = createWhatsAppLink({
    category: "Paket Wisata",
    title: waMessageTitle,
    price: `Rp ${activePrice.toLocaleString("id-ID")}`,
  });

  const mainImageUrl =
    typeof tour.image === "string" ? tour.image : urlFor(tour.image).url();

  return (
    <main className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm">
          <ol className="flex items-center gap-1.5 flex-wrap text-muted-foreground font-medium">
            <li>
              <Link
                href="/"
                className="flex items-center gap-1 hover:text-primary transition-colors"
              >
                <HomeIcon className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </Link>
            </li>

            <li>
              <ChevronRightIcon className="w-3.5 h-3.5 text-muted-foreground/60" />
            </li>

            <li>
              <Link
                href="/paket-wisata"
                className="hover:text-primary transition-colors"
              >
                Paket Wisata
              </Link>
            </li>

            <li>
              <ChevronRightIcon className="w-3.5 h-3.5 text-muted-foreground/60" />
            </li>

            <li className="font-bold text-primary truncate max-w-[200px] sm:max-w-xs">
              {tour.title}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-10">
            {/* GAMBAR UTAMA */}
            <div className="relative h-72 sm:h-[420px] w-full rounded-3xl overflow-hidden border border-muted shadow-sm">
              <Image
                src={mainImageUrl}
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

            {/* GALERI FOTO */}
            {tour.gallery && tour.gallery.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold text-lg">
                  <CameraIcon className="w-5 h-5 text-secondary" />
                  <h3>Galeri Wisata</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {tour.gallery.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative h-28 sm:h-36 rounded-2xl overflow-hidden border border-muted group"
                    >
                      <Image
                        src={urlFor(img).url()}
                        alt={img.caption || `Galeri ${idx + 1}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HIGHLIGHTS */}
            {tour.highlights && tour.highlights.length > 0 && (
              <div className="space-y-4 bg-muted/20 border border-muted p-6 rounded-3xl">
                <div className="flex items-center gap-2 text-primary font-bold text-lg">
                  <SparklesIcon className="w-5 h-5 text-accent" />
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

            {/* TABEL HARGA PAKET */}
            {tour.priceTable &&
              tour.priceTable.rows &&
              tour.priceTable.rows.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-primary font-bold text-lg">
                    <TableIcon className="w-5 h-5 text-secondary" />
                    <h3>Daftar Harga Lengkap</h3>
                  </div>
                  {tour.priceTable.subNote && (
                    <p className="text-xs text-muted-foreground">
                      {tour.priceTable.subNote}
                    </p>
                  )}
                  <div className="overflow-x-auto rounded-2xl border border-muted">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[500px]">
                      <thead>
                        <tr className="bg-muted/40 text-primary font-bold">
                          <th className="p-3 border-b border-muted">Peserta</th>
                          {categories.map((cat, idx) => (
                            <th key={idx} className="p-3 border-b border-muted">
                              {cat}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-muted/50">
                        {rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={`hover:bg-muted/10 transition-colors ${
                              rIdx === selectedRowIdx ? "bg-secondary/10" : ""
                            }`}
                          >
                            <td className="p-3 font-bold text-primary">
                              {row.paxRange}
                            </td>
                            {row.prices?.map((price, pIdx) => (
                              <td
                                key={pIdx}
                                className={`p-3 font-semibold ${
                                  rIdx === selectedRowIdx &&
                                  pIdx === selectedCategoryIdx
                                    ? "text-accent-hover font-black"
                                    : "text-secondary"
                                }`}
                              >
                                Rp {price.toLocaleString("id-ID")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            {/* INCLUDES & EXCLUDES */}
            {(tour.includes || tour.excludes) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {tour.includes && (
                  <div className="space-y-3 border border-muted p-5 rounded-3xl bg-background">
                    <h3 className="text-base font-bold text-primary flex items-center gap-2">
                      <CheckCircle2Icon className="w-5 h-5 text-emerald-500" />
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

                {tour.excludes && (
                  <div className="space-y-3 border border-muted p-5 rounded-3xl bg-background">
                    <h3 className="text-base font-bold text-primary flex items-center gap-2">
                      <XCircleIcon className="w-5 h-5 text-rose-500" />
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
                  <CalendarDaysIcon className="w-5 h-5 text-secondary" />
                  <h3>Rencana Perjalanan (Itinerary)</h3>
                </div>
                <div className="space-y-6 border-l-2 border-muted pl-4 ml-2">
                  {tour.itinerary.map((itin, idx) => (
                    <div key={idx} className="relative space-y-1.5">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-secondary border-2 border-background" />
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-secondary uppercase tracking-wider">
                          {itin.day}
                        </span>
                        -
                        <h4 className="text-sm font-bold text-primary">
                          {itin.title}
                        </h4>
                      </div>

                      {itin.activities && itin.activities.length > 0 ? (
                        <ul className="space-y-1 pt-1">
                          {itin.activities.map((act, aIdx) => (
                            <li
                              key={aIdx}
                              className="flex items-start gap-2 text-xs text-muted-foreground"
                            >
                              <span className="text-secondary font-bold">
                                •
                              </span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        itin.detail && (
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {itin.detail}
                          </p>
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (BOOKING CARD STICKY & DROPDOWN SELECTION) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-muted/20 border border-muted p-6 rounded-3xl space-y-6 shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-secondary">
                  <MapPinIcon className="w-4 h-4 shrink-0" />
                  <span>{tour.location}</span>
                </div>
                <h1 className="text-2xl font-extrabold text-primary leading-tight">
                  {tour.title}
                </h1>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground border-y border-muted py-3">
                <div className="flex items-center gap-1.5">
                  <ClockIcon className="w-4 h-4 text-secondary" />
                  <span>{tour.duration}</span>
                </div>
                {tour.rating && (
                  <div className="flex items-center gap-1.5">
                    <StarIcon className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-primary font-bold">
                      {tour.rating}
                    </span>
                  </div>
                )}
              </div>

              {/* SELECTION DROPDOWNS / OPTION BUTTONS */}
              {(categories.length > 0 || rows.length > 0) && (
                <div className="space-y-4 pt-1">
                  {/* Pilihan Kategori / Tipe Hotel */}
                  {categories.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <SparklesIcon className="w-3.5 h-3.5 text-accent" />
                        Pilih Kategori Paket
                      </label>
                      <div className="relative">
                        <select
                          value={selectedCategoryIdx}
                          onChange={(e) =>
                            setSelectedCategoryIdx(Number(e.target.value))
                          }
                          className="w-full appearance-none bg-background border border-muted text-primary text-xs font-bold py-3 px-4 pr-8 rounded-xl focus:outline-none focus:border-secondary transition-all cursor-pointer shadow-sm"
                        >
                          {categories.map((cat, idx) => (
                            <option key={idx} value={idx}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <ChevronDownIcon className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {/* Pilihan Jumlah Peserta */}
                  {rows.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <UsersIcon className="w-3.5 h-3.5 text-secondary" />
                        Jumlah Peserta (Pax)
                      </label>
                      <div className="relative">
                        <select
                          value={selectedRowIdx}
                          onChange={(e) =>
                            setSelectedRowIdx(Number(e.target.value))
                          }
                          className="w-full appearance-none bg-background border border-muted text-primary text-xs font-bold py-3 px-4 pr-8 rounded-xl focus:outline-none focus:border-secondary transition-all cursor-pointer shadow-sm"
                        >
                          {rows.map((row, idx) => (
                            <option key={idx} value={idx}>
                              {row.paxRange}
                            </option>
                          ))}
                        </select>
                        <ChevronDownIcon className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* HARGA AKTIF */}
              <div className="space-y-1 bg-background border border-muted p-4 rounded-2xl">
                <span className="text-xs text-muted-foreground block">
                  Harga Estimasi ({activePaxRange || "1 Pax"})
                </span>
                <p className="text-3xl font-extrabold text-primary">
                  Rp {activePrice.toLocaleString("id-ID")}
                  <span className="text-xs text-muted-foreground font-normal">
                    {" "}
                    /pax
                  </span>
                </p>
              </div>

              {/* KEUNGGULAN & CTA WA */}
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
                    <ShieldCheckIcon className="w-4 h-4 text-accent shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <Link
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick("Paket Wisata", waMessageTitle)
                }
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-accent hover:bg-accent-hover text-primary font-bold text-sm rounded-2xl transition-all shadow-md active:scale-95"
              >
                <MessageCircleIcon className="w-5 h-5" />
                <span>Pesan via WhatsApp</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
