"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Car } from "lucide-react";
import { urlFor } from "@/sanity/lib/client";
import { CarProps } from "@/lib/type";
import { matchesVehicleType } from "@/lib/vehicle-filter";
import CardVehicles from "../ui/CardVehicles";
import AvailabilityFrame, { sortByAvailability } from "./AvailabilityFrame";
import CatalogHeader from "../ui/CatalogHeader";
import CatalogFilterBar from "../ui/CatalogFilterBar";
import LoadMoreButton from "../ui/LoadMoreButton";

interface SanityCar extends Omit<CarProps, "image"> {
  _id: string;
  image: any;
  availability?: string; // tersedia | disewa | perawatan
}

const TRANSMISSION_OPTIONS = [
  { value: "all", label: "Semua Transmisi" },
  { value: "automatic", label: "Automatic (Matic)" },
  { value: "manual", label: "Manual" },
];

const INITIAL_LIMIT = 9;

function RentCarBody({
  cars,
  initialQuery,
  initialType,
}: {
  cars: SanityCar[];
  initialQuery: string;
  initialType: string;
}) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTransmission, setSelectedTransmission] =
    useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT);

  // Synchronize URL query parameter
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Reset limit if filter changes
  useEffect(() => {
    setVisibleCount(INITIAL_LIMIT);
  }, [searchQuery, selectedTransmission, initialType]);

  // Filter data
  const filteredCars = cars.filter((car) => {
    const matchesSearch =
      car.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (car.brand &&
        car.brand.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTransmission =
      selectedTransmission === "all" ||
      car.transmission.toLowerCase() === selectedTransmission.toLowerCase();

    const matchesType = matchesVehicleType(initialType, [
      ...(car.features ?? []),
      car.title,
    ]);

    return matchesSearch && matchesTransmission && matchesType;
  });

  const displayedCars = sortByAvailability(filteredCars).slice(0, visibleCount);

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

        {filteredCars.length > 0 ? (
          /* CATALOG GRID & LOAD MORE */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedCars.map((car) => (
                <AvailabilityFrame key={car._id} status={car.availability}>
                  <CardVehicles
                    id={car._id}
                    title={car.title}
                    image={
                      car.image
                        ? urlFor(car.image).url()
                        : "/placeholder-car.jpg"
                    }
                    pricePerDay={car.pricePerDay}
                    transmission={car.transmission}
                    features={car.features}
                    seats={car.seats}
                    brand={car.brand}
                    type="mobil"
                  />
                </AvailabilityFrame>
              ))}
            </div>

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

function RentCarContent({ cars }: { cars: SanityCar[] }) {
  const searchParams = useSearchParams();
  return (
    <RentCarBody
      cars={cars}
      initialQuery={searchParams.get("q") || ""}
      initialType={searchParams.get("type") || ""}
    />
  );
}

export default function RentCarView({ cars }: { cars: CarProps[] }) {
  const list = cars as SanityCar[];
  // useSearchParams membuat bagian ini dirender di browser saja. Supaya Google tetap
  // melihat daftar lengkap, tampilan awal (fallback) berisi seluruh daftar dari server.
  return (
    <Suspense
      fallback={<RentCarBody cars={list} initialQuery="" initialType="" />}
    >
      <RentCarContent cars={list} />
    </Suspense>
  );
}
