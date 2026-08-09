"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TOUR_PACKAGES } from "@/data/dummy-data";
import CardDestination from "../ui/CardDestination";
import CatalogHeader from "../ui/CatalogHeader";
import CatalogFilterBar from "../ui/CatalogFilterBar";

const DURATION_OPTIONS = [
  { value: "all", label: "Semua Durasi" },
  { value: "1day", label: "1 Hari (Day Trip)" },
  { value: "multi", label: "Multi-Day (2D1N+)" },
];

function TourPackagesContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedDuration, setSelectedDuration] = useState<string>("all");

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const filteredTours = TOUR_PACKAGES.filter((tour) => {
    const matchesSearch =
      tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tour.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDuration =
      selectedDuration === "all" ||
      (selectedDuration === "1day" && tour.duration.includes("1 Hari")) ||
      (selectedDuration === "multi" && !tour.duration.includes("1 Hari"));

    return matchesSearch && matchesDuration;
  });

  return (
    <main className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER SECTION */}
        <CatalogHeader
          badgeText="Katalog Destinasi"
          title="Paket Wisata Pilihan"
          description="Temukan destinasi impianmu mulai dari Open Trip hemat hingga Private Trip eksklusif dengan pelayanan terbaik."
        />

        {/* SEARCH & FILTER BAR */}
        <CatalogFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Cari destinasi atau nama paket (misal: Bali, Bromo)..."
          selectedFilter={selectedDuration}
          onFilterChange={setSelectedDuration}
          filterOptions={DURATION_OPTIONS}
        />

        {/* CATALOG GRID */}
        {filteredTours.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTours.map((tour) => (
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
        ) : (
          /* EMPTY STATE */
          <div className="text-center py-16 bg-muted/20 rounded-3xl border border-muted max-w-md mx-auto space-y-3">
            <p className="text-lg font-bold text-primary">
              Destinasi Tidak Ditemukan
            </p>
            <p className="text-xs text-muted-foreground">
              Coba gunakan kata kunci lain atau ubah filter durasi pencarianmu.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedDuration("all");
              }}
              className="text-xs font-bold text-secondary underline pt-2 hover:text-primary"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function TourPackages() {
  return (
    <Suspense fallback={null}>
      <TourPackagesContent />
    </Suspense>
  );
}
