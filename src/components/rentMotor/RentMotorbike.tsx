"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Bike } from "lucide-react";
import { client } from "@/sanity/lib/client";
import { MotorbikeProps } from "@/lib/type";
import CardMotorbike from "@/components/ui/CardMotorbike";
import CatalogHeader from "@/components/ui/CatalogHeader";
import CatalogFilterBar from "@/components/ui/CatalogFilterBar";
import LoadMoreButton from "@/components/ui/LoadMoreButton";

const MOTOR_TRANSMISSION_OPTIONS = [
  { value: "all", label: "Semua Transmisi" },
  { value: "automatic", label: "Matic" },
  { value: "manual", label: "Manual / Kopling" },
];

const INITIAL_LIMIT = 9;

function RentMotorbikeContent() {
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") || "";
  const initialType = searchParams.get("type") || "";

  const [motors, setMotors] = useState<MotorbikeProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTransmission, setSelectedTransmission] =
    useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT);

  // Fetch data dari Sanity Studio
  useEffect(() => {
    async function fetchMotors() {
      try {
        setLoading(true);
        // GROQ query "motorbike" / "vehicle"
        const query = `*[_type == "motorbike" || (_type == "vehicle" && type == "motor")] | order(_createdAt desc) {
          _id,
          "title": select(defined(title) => title, name),
          brand,
          pricePerDay,
          transmission,
          features,
          image
        }`;
        const data = await client.fetch(query);
        setMotors(data);
      } catch (error) {
        console.error("Gagal mengambil data sewa motor dari Sanity:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchMotors();
  }, []);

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

    let matchesType = true;
    if (initialType) {
      const typeLower = initialType.toLowerCase().replace("-", " ");
      matchesType =
        (motor.features &&
          motor.features.some((feature) =>
            feature.toLowerCase().includes(typeLower),
          )) ||
        Boolean(motor.transmission?.toLowerCase().includes(typeLower));
    }

    return matchesSearch && matchesTransmission && matchesType;
  });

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

        {/* CATALOG GRID */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-3xl bg-muted/30 animate-pulse border border-muted"
              />
            ))}
          </div>
        ) : filteredMotors.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedMotors.map((motor) => (
                <CardMotorbike
                  key={motor._id || motor.id || motor.title}
                  {...motor}
                />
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

export default function RentMotorbike() {
  return (
    <Suspense fallback={null}>
      <RentMotorbikeContent />
    </Suspense>
  );
}
