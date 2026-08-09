"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOUR_PACKAGES } from "@/data/dummy-data";
import CardDestination from "../ui/CardDestination";

export default function FeaturedTours() {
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
          {TOUR_PACKAGES.slice(0, 3).map((tour) => (
            <CardDestination
              id={tour.id}
              key={tour.id}
              title={tour.title}
              image={tour.image}
              badge={tour.badge}
              rating={tour.rating}
              location={tour.location}
              duration={tour.duration}
              price={tour.price}
              slug={tour.slug}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
