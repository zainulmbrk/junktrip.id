"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { client } from "@/sanity/lib/client";
import { TourProps } from "@/lib/type";
import CardDestination from "../ui/CardDestination";

export default function FeaturedTours() {
  const [tours, setTours] = useState<TourProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchFeaturedTours() {
      try {
        setLoading(true);
        const query = `*[_type == "tour"] | order(_createdAt desc)[0...3] {
          _id,
          title,
          "slug": slug.current,
          badge,
          location,
          duration,
          price,
          rating,
          image
        }`;
        const data = await client.fetch(query);
        setTours(data);
      } catch (error) {
        console.error("Gagal mengambil data paket wisata populer:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchFeaturedTours();
  }, []);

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
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-96 rounded-3xl bg-muted/30 animate-pulse border border-muted"
              />
            ))}
          </div>
        ) : tours.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tours.map((tour) => (
              <CardDestination key={tour._id || tour.title} {...tour} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted/20 rounded-3xl border border-muted max-w-md mx-auto">
            <p className="text-xs text-muted-foreground">
              Belum ada paket wisata populer yang ditambahkan.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
