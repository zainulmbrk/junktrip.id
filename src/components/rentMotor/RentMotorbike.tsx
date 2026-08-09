"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Bike } from "lucide-react";
import { VEHICLES } from "@/data/motorBike-data";
import CardMotorbike from "@/components/ui/CardMotorbike";
import CatalogHeader from "@/components/ui/CatalogHeader";
import CatalogFilterBar from "@/components/ui/CatalogFilterBar";
import LoadMoreButton from "@/components/ui/LoadMoreButton";

// Opsi filter transmisi motor
const MOTOR_TRANSMISSION_OPTIONS = [
  { value: "all", label: "Semua Transmisi" },
  { value: "automatic", label: "Matic" },
  { value: "manual", label: "Manual / Kopling" },
];

const INITIAL_LIMIT = 9; // limit pagination

function RentMotorbikeContent() {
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

  const motorbikeVehicles = VEHICLES.filter((v) => v.type === "motor");

  // Logic Filter Search & Transmisi
  const filteredMotors = motorbikeVehicles.filter((motor) => {
    // 1. Match Keyword (Search by Name/Brand)
    const matchesSearch =
      motor.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      motor.brand?.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Match Transmisi
    const matchesTransmission =
      selectedTransmission === "all" ||
      motor.transmission.toLowerCase() === selectedTransmission.toLowerCase();

    // 3. Match the Service Type / Category from the Hero Section (e.g., 'automatic', 'big
    let matchesType = true;
    if (initialType) {
      const typeLower = initialType.toLowerCase().replace("-", " ");
      matchesType =
        motor.features.some((feature) =>
          feature.toLowerCase().includes(typeLower),
        ) || motor.transmission.toLowerCase().includes(typeLower);
    }

    return matchesSearch && matchesTransmission && matchesType;
  });

  // Cut the motor data according to the active limit.
  const displayedMotors = filteredMotors.slice(0, visibleCount);

  return (
    <main className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER SECTION */}
        <CatalogHeader
          badgeIcon={<Bike className="w-4 h-4" />}
          badgeText="Praktis & Bebas Macet"
          title="Sewa Motor Harian"
          description="Jelajahi setiap sudut kota dengan lincah. Semua unit termasuk 2 helm bersih, jas hujan duo, dan perawatan rutin terjamin."
        />

        {/* SEARCH & FILTER BAR */}
        <CatalogFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Cari tipe motor (misal: NMAX, Scoopy)..."
          selectedFilter={selectedTransmission}
          onFilterChange={setSelectedTransmission}
          filterOptions={MOTOR_TRANSMISSION_OPTIONS}
          maxWidthClass="max-w-4xl"
        />

        {/* CATALOG GRID & LOAD MORE */}
        {filteredMotors.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedMotors.map((motor) => (
                <CardMotorbike
                  id={motor.id}
                  key={motor.id}
                  title={motor.title}
                  transmission={motor.transmission}
                  features={motor.features}
                  pricePerDay={motor.pricePerDay}
                  image={motor.image}
                  type={motor.type}
                  brand={motor.brand}
                />
              ))}
            </div>

            {/* REUSABLE LOAD MORE BUTTON */}
            <LoadMoreButton
              totalItems={filteredMotors.length}
              visibleCount={visibleCount}
              onLoadMore={() => setVisibleCount((prev) => prev + INITIAL_LIMIT)}
              label="Tampilkan Lebih Banyak Motor"
            />
          </>
        ) : (
          /* EMPTY STATE */
          <div className="text-center py-16 bg-muted/20 rounded-3xl border border-muted max-w-md mx-auto space-y-3">
            <p className="text-lg font-bold text-primary">
              Motor Tidak Ditemukan
            </p>
            <p className="text-xs text-muted-foreground">
              Coba kata kunci armada lain atau ubah pilihan filter.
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

export default function RentMotorbike() {
  return (
    <Suspense fallback={null}>
      <RentMotorbikeContent />
    </Suspense>
  );
}
