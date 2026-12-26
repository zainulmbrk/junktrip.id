"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TourProps } from "@/lib/type";
import CardDestination from "../ui/CardDestination";
import CatalogHeader from "../ui/CatalogHeader";
import CatalogFilterBar from "../ui/CatalogFilterBar";

const DURATION_OPTIONS = [
  { value: "all", label: "Semua Durasi" },
  { value: "1day", label: "1 Hari (Day Trip)" },
  { value: "multi", label: "Multi-Day (2D1N+)" },
];

function TourPackagesBody({
  tours,
  initialQuery,
}: {
  tours: TourProps[];
  initialQuery: string;
}) {
  // State Filter & Search
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedDuration, setSelectedDuration] = useState<string>("all");

  // Sync param URL
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Logika Filter Data
  const filteredTours = tours.filter((tour) => {
    const matchesSearch =
      tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tour.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDuration =
      selectedDuration === "all" ||
      (selectedDuration === "1day" &&
        tour.duration.toLowerCase().includes("1 hari")) ||
      (selectedDuration === "multi" &&
        !tour.duration.toLowerCase().includes("1 hari"));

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

        {filteredTours.length > 0 ? (
          /* CATALOG GRID */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTours.map((tour) => (
              <CardDestination key={tour._id || tour.title} {...tour} />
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
              className="text-xs font-bold text-secondary underline pt-2 hover:text-primary cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function TourPackagesContent({ tours }: { tours: TourProps[] }) {
  const searchParams = useSearchParams();
  return (
    <TourPackagesBody tours={tours} initialQuery={searchParams.get("q") || ""} />
  );
}

export default function TourPackagesView({ tours }: { tours: TourProps[] }) {
  // useSearchParams membuat bagian ini dirender di browser saja. Supaya Google tetap
  // melihat daftar lengkap, tampilan awal (fallback) berisi seluruh daftar dari server.
  return (
    <Suspense fallback={<TourPackagesBody tours={tours} initialQuery="" />}>
      <TourPackagesContent tours={tours} />
    </Suspense>
  );
}
