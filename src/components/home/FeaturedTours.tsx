"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Clock, MapPin, ArrowRight, MessageCircle } from "lucide-react";
import { TOUR_PACKAGES } from "@/data/dummy-data";
import { createWhatsAppLink } from "@/lib/whatsapp";

export default function FeaturedTours() {
  const adminPhone = "6281234567890";

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h2 className="text-xs font-bold tracking-widest text-secondary uppercase mb-2">
              Destinasi Pilihan
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
              Paket Wisata Populer
            </p>
          </div>
          <Link
            href="/paket-wisata"
            className="inline-flex items-center gap-2 text-sm font-bold text-secondary hover:text-primary transition-colors group"
          >
            <span>Lihat Semua Paket</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* TOURS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {TOUR_PACKAGES.map((tour, index) => {
            const waBookingUrl = createWhatsAppLink({
              phone: adminPhone,
              category: "Wisata",
              title: tour.title,
            });

            return (
              <motion.div
                key={tour.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-background rounded-3xl overflow-hidden border border-muted shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
              >
                {/* IMAGE CONTAINER */}
                <div className="relative h-60 w-full overflow-hidden">
                  <Image
                    src={tour.image}
                    alt={tour.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent opacity-60" />

                  {/* BADGE (IF EXISTS) */}
                  {tour.badge && (
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-primary/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
                        {tour.badge}
                      </span>
                    </div>
                  )}

                  {/* RATING */}
                  <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-xs font-bold text-primary shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                    <span>{tour.rating}</span>
                  </div>

                  {/* LOCATION */}
                  <div className="absolute bottom-3 left-4 flex items-center gap-1 text-white text-xs font-medium">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    <span>{tour.location}</span>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-secondary mb-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{tour.duration}</span>
                    </div>

                    <h3 className="text-xl font-bold text-primary group-hover:text-secondary transition-colors line-clamp-1">
                      {tour.title}
                    </h3>
                  </div>

                  {/* PRICE & ACTION */}
                  <div className="pt-4 border-t border-muted flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs text-muted-foreground block">
                        Mulai dari
                      </span>
                      <span className="text-lg font-extrabold text-primary">
                        Rp {tour.price.toLocaleString("id-ID")}
                      </span>
                    </div>

                    <Link
                      href={waBookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-primary font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Book WA</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
