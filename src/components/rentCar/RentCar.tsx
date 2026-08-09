"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Car } from "lucide-react";
import { VEHICLES } from "@/data/car-data";
import CardVehicles from "../ui/CardVehicles";
import CatalogHeader from "../ui/CatalogHeader";
import CatalogFilterBar from "../ui/CatalogFilterBar";
import LoadMoreButton from "../ui/LoadMoreButton";

const TRANSMISSION_OPTIONS = [
  { value: "all", label: "Semua Transmisi" },
  { value: "automatic", label: "Automatic (Matic)" },
  { value: "manual", label: "Manual" },
];

const INITIAL_LIMIT = 9;

function RentCarContent() {
  const searchParams = useSearchParams();

  // Get the search query from the URL (if triggered from Hero Section)
  const initialQuery = searchParams.get("q") || "";
  const initialType = searchParams.get("type") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTransmission, setSelectedTransmission] =
    useState<string>("all");

  // State to control the number of motor vehicles displayed
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT);

  // Synchronize the search keyword if the URL parameters change
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Reset pagination to the initial limit if the search or filter changes
  useEffect(() => {
    setVisibleCount(INITIAL_LIMIT);
  }, [searchQuery, selectedTransmission, initialType]);

  const carVehicles = VEHICLES.filter((v) => v.type === "mobil");

  const filteredCars = carVehicles.filter((car) => {
    // 1. Match Keyword (Search by Name/Brand)
    const matchesSearch =
      car.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.brand?.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Match Transmisi
    const matchesTransmission =
      selectedTransmission === "all" ||
      car.transmission.toLowerCase() === selectedTransmission.toLowerCase();

    //3. Match the Service Type / Category from the Hero Section (e.g., 'lepas kunci', 'driver')
    let matchesType = true;
    if (initialType) {
      const typeLower = initialType.toLowerCase().replace("-", " ");
      matchesType = car.features.some((feature) =>
        feature.toLowerCase().includes(typeLower),
      );
    }

    return matchesSearch && matchesTransmission && matchesType;
  });

  // Cut the vehicles data according to the active limit.
  const displayedCars = filteredCars.slice(0, visibleCount);

  return (
    <main className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER SECTION */}
        <CatalogHeader
          badgeIcon={<Car className="w-4 h-4" />}
          badgeText="Armada Nyaman & Terawat"
          title="Sewa Mobil Nyaman"
          description="Pilihan unit mobil matic dan manual terbaik untuk perjalanan bisnis, liburan keluarga, atau keliling kota tanpa cemas."
        />

        {/* SEARCH & FILTER BAR */}
        <CatalogFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Cari unit mobil (misal: Innova, Avanza)..."
          selectedFilter={selectedTransmission}
          onFilterChange={setSelectedTransmission}
          filterOptions={TRANSMISSION_OPTIONS}
        />

        {/* CATALOG GRID & LOAD MORE */}
        {filteredCars.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedCars.map((car) => (
                <CardVehicles
                  id={car.id}
                  key={car.id}
                  title={car.title}
                  image={car.image}
                  pricePerDay={car.pricePerDay}
                  transmission={car.transmission}
                  features={car.features}
                  type={car.type}
                  seats={car.seats}
                  brand={car.brand}
                />
              ))}
            </div>

            {/* REUSABLE LOAD MORE BUTTON */}
            <LoadMoreButton
              totalItems={filteredCars.length}
              visibleCount={visibleCount}
              onLoadMore={() => setVisibleCount((prev) => prev + INITIAL_LIMIT)}
              label="Tampilkan Lebih Banyak Mobil"
            />
          </>
        ) : (
          /* EMPTY STATE */
          <div className="text-center py-16 bg-muted/20 rounded-3xl border border-muted max-w-md mx-auto space-y-3">
            <p className="text-lg font-bold text-primary">
              Mobil Tidak Ditemukan
            </p>
            <p className="text-xs text-muted-foreground">
              Coba kata kunci armada lain atau ubah pilihan filter transmisi.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedTransmission("all");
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

export default function RentCar() {
  return (
    <Suspense fallback={null}>
      <RentCarContent />
    </Suspense>
  );
}
