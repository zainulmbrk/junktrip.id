"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Car } from "lucide-react";
import { client, urlFor } from "@/sanity/lib/client";
import { CarProps } from "@/lib/type";
import CardVehicles from "../ui/CardVehicles";
import CatalogHeader from "../ui/CatalogHeader";
import CatalogFilterBar from "../ui/CatalogFilterBar";
import LoadMoreButton from "../ui/LoadMoreButton";

interface SanityCar extends Omit<CarProps, "image"> {
  _id: string;
  image: any;
}

const TRANSMISSION_OPTIONS = [
  { value: "all", label: "Semua Transmisi" },
  { value: "automatic", label: "Automatic (Matic)" },
  { value: "manual", label: "Manual" },
];

const INITIAL_LIMIT = 9;

function RentCarContent() {
  const searchParams = useSearchParams();

  // State for Sanity Data
  const [cars, setCars] = useState<SanityCar[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Get search params
  const initialQuery = searchParams.get("q") || "";
  const initialType = searchParams.get("type") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTransmission, setSelectedTransmission] =
    useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT);

  // Fetch Data from Sanity
  useEffect(() => {
    async function fetchCars() {
      try {
        setLoading(true);
        const query = `*[_type == "car"] | order(_createdAt desc) {
          _id,
          title,
          brand,
          pricePerDay,
          transmission,
          seats,
          features,
          image
        }`;
        const data = await client.fetch(query);
        setCars(data);
      } catch (error) {
        console.error("Gagal mengambil data mobil dari Sanity:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCars();
  }, []);

  // Synchronize URL query parameter
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Reset limit if filter changes
  useEffect(() => {
    setVisibleCount(INITIAL_LIMIT);
  }, [searchQuery, selectedTransmission, initialType]);

  // Filter data from Sanity
  const filteredCars = cars.filter((car) => {
    const matchesSearch =
      car.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (car.brand &&
        car.brand.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTransmission =
      selectedTransmission === "all" ||
      car.transmission.toLowerCase() === selectedTransmission.toLowerCase();

    let matchesType = true;
    if (initialType && car.features) {
      const typeLower = initialType.toLowerCase().replace("-", " ");
      matchesType = car.features.some((feature) =>
        feature.toLowerCase().includes(typeLower),
      );
    }

    return matchesSearch && matchesTransmission && matchesType;
  });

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

        {/* LOADING STATE */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-96 rounded-3xl bg-muted/30 animate-pulse border border-muted"
              />
            ))}
          </div>
        ) : filteredCars.length > 0 ? (
          /* CATALOG GRID & LOAD MORE */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedCars.map((car) => (
                <CardVehicles
                  id={car._id}
                  key={car._id}
                  title={car.title}
                  image={
                    car.image ? urlFor(car.image).url() : "/placeholder-car.jpg"
                  }
                  pricePerDay={car.pricePerDay}
                  transmission={car.transmission}
                  features={car.features}
                  seats={car.seats}
                  brand={car.brand}
                  type="mobil"
                />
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

export default function RentCar() {
  return (
    <Suspense fallback={null}>
      <RentCarContent />
    </Suspense>
  );
}
