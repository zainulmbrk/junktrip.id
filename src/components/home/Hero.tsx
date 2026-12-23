"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Compass, Car, Bike, MapPin } from "lucide-react";
import { Button } from "../ui/button";
import { HERO_DEFAULT, type HeroData } from "@/lib/hero-data";

export default function Hero({ data }: { data?: HeroData | null }) {
  const router = useRouter();

  // Teks, angka, dan gambar diatur dari Dashboard → Hero Beranda.
  // Tanpa data, tampilan sama seperti sebelumnya.
  const hero = data ?? HERO_DEFAULT;

  // State Form
  const [activeTab, setActiveTab] = useState<"tour" | "car" | "bike">("tour");
  const [locationQuery, setLocationQuery] = useState("");
  const [serviceType, setServiceType] = useState("");

  // Handler Submit Form
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    let basePath = "/paket-wisata";
    const params = new URLSearchParams();

    if (locationQuery.trim()) {
      params.set("q", locationQuery.trim());
    }

    if (activeTab === "tour") {
      basePath = "/paket-wisata";
      if (serviceType && serviceType !== "Semua Kategori Tour") {
        params.set("category", serviceType);
      }
    } else if (activeTab === "car") {
      basePath = "/sewa-mobil";
      if (serviceType && serviceType !== "Semua Tipe Layanan") {
        params.set("type", serviceType);
      }
    } else if (activeTab === "bike") {
      basePath = "/sewa-motor";
      if (serviceType && serviceType !== "Semua Tipe Motor") {
        params.set("type", serviceType);
      }
    }

    const queryString = params.toString();
    const targetUrl = queryString ? `${basePath}?${queryString}` : basePath;

    router.push(targetUrl);
  };

  // Helper for the icon inside the input field based on the active tab
  const renderInputIcon = () => {
    switch (activeTab) {
      case "car":
        return (
          <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
        );
      case "bike":
        return (
          <Bike className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
        );
      default:
        return (
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
        );
    }
  };

  // Helper for determining the input placeholder based on the active tab
  const getPlaceholder = () => {
    switch (activeTab) {
      case "car":
        return "Cari Avanza, Innova, Brio, dll...";
      case "bike":
        return "Cari Beat, Scoopy, NMAX, Vespa, dll...";
      default:
        return "Cari Labuan Bajo, Bali, dll...";
    }
  };

  return (
    <section className="relative w-full min-h-[85vh] flex items-center justify-center overflow-hidden py-20">
      {/* BACKGROUND IMAGE WITH OVERLAY */}
      <div className="absolute inset-0 z-0">
        <Image
          src={hero.backgroundUrl}
          alt={hero.backgroundAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/75 to-primary/50" />
      </div>

      {/* CONTENT CONTAINER */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center md:text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* LEFT: TEXT HERO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            {hero.badge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/20 border border-accent/40 text-accent text-xs sm:text-sm font-semibold backdrop-blur-md">
                <Compass className="w-4 h-4" />
                <span>{hero.badge}</span>
              </div>
            )}

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight">
              {hero.titleBefore}
              {hero.titleHighlight && (
                <>
                  {" "}
                  <span className="text-accent underline decoration-accent/40 underline-offset-8">
                    {hero.titleHighlight}
                  </span>
                </>
              )}
            </h1>

            <p className="text-lg sm:text-xl text-muted/90 max-w-2xl font-normal leading-relaxed">
              {hero.description}
            </p>

            {hero.stats.length > 0 && (
              <div className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-8 text-white">
                {hero.stats.map((stat, i) => (
                  <div key={i} className="flex items-center gap-8">
                    {i > 0 && <div className="h-8 w-px bg-muted/20" />}
                    <div>
                      <p className="text-2xl font-extrabold text-accent">
                        {stat.value}
                      </p>
                      <p className="text-xs text-muted/80 font-medium">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* RIGHT: SEARCH WIDGET */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 w-full max-w-md mx-auto"
          >
            <div className="bg-background rounded-3xl p-6 shadow-2xl border border-muted">
              {/* TAB SELECTION */}
              <div className="flex bg-muted rounded-2xl p-1 mb-6">
                <Button
                  size={"lg"}
                  variant={"ghost"}
                  onClick={() => {
                    setActiveTab("tour");
                    setServiceType("");
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all ${
                    activeTab === "tour"
                      ? "bg-primary text-white shadow-md"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  Tour
                </Button>
                <Button
                  size={"lg"}
                  variant={"ghost"}
                  onClick={() => {
                    setActiveTab("car");
                    setServiceType("");
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all ${
                    activeTab === "car"
                      ? "bg-primary text-white shadow-md"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  <Car className="w-4 h-4" />
                  Mobil
                </Button>
                <Button
                  size={"lg"}
                  variant={"ghost"}
                  onClick={() => {
                    setActiveTab("bike");
                    setServiceType("");
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all ${
                    activeTab === "bike"
                      ? "bg-primary text-white shadow-md"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  <Bike className="w-4 h-4" />
                  Motor
                </Button>
              </div>

              {/* SEARCH FORM */}
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
                    {activeTab === "tour"
                      ? "Tujuan Destinasi"
                      : "Cari Kendaraan"}
                  </label>
                  <div className="relative">
                    {renderInputIcon()}
                    <input
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder={getPlaceholder()}
                      className="w-full pl-10 pr-4 py-3 bg-muted/40 rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary transition-colors text-primary placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
                    Tipe Layanan
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-4 py-3 bg-muted/40 rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary transition-colors text-primary cursor-pointer"
                  >
                    {activeTab === "tour" && (
                      <>
                        <option value="">Semua Kategori Tour</option>
                        <option value="open-trip">Open Trip (Hemat)</option>
                        <option value="private-trip">
                          Private Trip (Exclusive)
                        </option>
                        <option value="honeymoon">Honeymoon Package</option>
                      </>
                    )}
                    {activeTab === "car" && (
                      <>
                        <option value="">Semua Tipe Layanan</option>
                        <option value="lepas-kunci">
                          Lepas Kunci (Self Drive)
                        </option>
                        <option value="dengan-driver">
                          Dengan Driver + BBM
                        </option>
                        <option value="vip">Mewah / VIP</option>
                      </>
                    )}
                    {activeTab === "bike" && (
                      <>
                        <option value="">Semua Tipe Motor</option>
                        <option value="automatic">
                          Matic Standar (Scoopy/Vario)
                        </option>
                        <option value="big-scooter">
                          Big Scooter (NMAX/PCX)
                        </option>
                        <option value="manual">Manual / Trail</option>
                      </>
                    )}
                  </select>
                </div>

                <Button
                  type="submit"
                  size={"xl"}
                  variant={"secondary"}
                  className={"w-full font-bold cursor-pointer"}
                >
                  <Search className="w-4 h-4" />
                  Cari Sekarang
                </Button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
