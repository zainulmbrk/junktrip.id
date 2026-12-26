"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Bike } from "lucide-react";
import type { MotorbikeProps as BaseMotorbikeProps } from "@/lib/type";
import { matchesVehicleType } from "@/lib/vehicle-filter";
import CardMotorbike from "@/components/ui/CardMotorbike";
import AvailabilityFrame, {
  sortByAvailability,
} from "./AvailabilityFrame";
import CatalogHeader from "@/components/ui/CatalogHeader";
import CatalogFilterBar from "@/components/ui/CatalogFilterBar";
import LoadMoreButton from "@/components/ui/LoadMoreButton";

// availability: tersedia | disewa | perawatan (kosong = tersedia)
type MotorbikeProps = BaseMotorbikeProps & { availability?: string };

const MOTOR_TRANSMISSION_OPTIONS = [
  { value: "all", label: "Semua Transmisi" },
  { value: "automatic", label: "Matic" },
  { value: "manual", label: "Manual / Kopling" },
];

const INITIAL_LIMIT = 9;

function RentMotorbikeBody({
  motors,
  initialQuery,
  initialType,
}: {
  motors: MotorbikeProps[];
  initialQuery: string;
  initialType: string;
}) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTransmission, setSelectedTransmission] =
    useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setVisibleCount(INITIAL_LIMIT);
  }, [searchQuery, selectedTransmission, initialType]);

  // Logic Filter Search & Transmisi
  const filteredMotors = motors.filter((motor) => {
    const matchesSearch =
      motor.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      motor.brand?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTransmission =
      selectedTransmission === "all" ||
      motor.transmission?.toLowerCase() === selectedTransmission.toLowerCase();

    const matchesType = matchesVehicleType(initialType, [
      ...(motor.features ?? []),
      motor.transmission,
      motor.title,
      motor.brand,
    ]);

    return matchesSearch && matchesTransmission && matchesType;
  });

  const displayedMotors = sortByAvailability(filteredMotors).slice(
    0,
    visibleCount,
  );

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

        {/* CATALOG GRID */}
        {filteredMotors.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedMotors.map((motor) => (
                <AvailabilityFrame
                  key={motor._id || motor.id || motor.title}
                  status={motor.availability}
                >
                  <CardMotorbike {...motor} />
                </AvailabilityFrame>
              ))}
            </div>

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

function RentMotorbikeContent({ motors }: { motors: MotorbikeProps[] }) {
  const searchParams = useSearchParams();
  return (
    <RentMotorbikeBody
      motors={motors}
      initialQuery={searchParams.get("q") || ""}
      initialType={searchParams.get("type") || ""}
    />
  );
}

export default function RentMotorbikeView({
  motors,
}: {
  motors: MotorbikeProps[];
}) {
  // useSearchParams membuat bagian ini dirender di browser saja. Supaya Google tetap
  // melihat daftar lengkap, tampilan awal (fallback) berisi seluruh daftar dari server.
  return (
    <Suspense
      fallback={
        <RentMotorbikeBody motors={motors} initialQuery="" initialType="" />
      }
    >
      <RentMotorbikeContent motors={motors} />
    </Suspense>
  );
}
