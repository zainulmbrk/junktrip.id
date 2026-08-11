"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Car,
  Bike,
  ShieldCheck,
  Tag,
  Clock,
  LucideIcon,
} from "lucide-react";
import { client } from "@/sanity/lib/client";
import { ServiceProps, AdvantageProps } from "@/lib/type";

// Mapping icon dari string Sanity ke Lucide Icon
const ICON_MAP: Record<string, LucideIcon> = {
  Compass,
  Car,
  Bike,
  ShieldCheck,
  Tag,
  Clock,
};

export default function Services() {
  const [services, setServices] = useState<ServiceProps[]>([]);
  const [advantages, setAdvantages] = useState<AdvantageProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        const serviceQuery = `*[_type == "service"] | order(order asc) {
          _id,
          title,
          badge,
          description,
          linkUrl,
          iconName
        }`;

        const advantageQuery = `*[_type == "advantage"] | order(order asc) {
          _id,
          title,
          description,
          iconName
        }`;

        const [servicesData, advantagesData] = await Promise.all([
          client.fetch<ServiceProps[]>(serviceQuery),
          client.fetch<AdvantageProps[]>(advantageQuery),
        ]);

        setServices(servicesData);
        setAdvantages(advantagesData);
      } catch (error) {
        console.error("Gagal mengambil data layanan dari Sanity:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <section className="py-20 bg-muted/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER SECTION */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-xs font-bold tracking-widest text-secondary uppercase">
            Layanan Utama Kami
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            Pilih Layanan Terbaik Untuk Liburanmu
          </p>
          <p className="text-muted-foreground text-base">
            Semua kebutuhan transportasi dan tour dikemas dengan standar
            pelayanan terbaik untuk kepuasan perjalanan Anda.
          </p>
        </div>

        {/* SERVICE CARDS GRID */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-3xl bg-muted/30 animate-pulse border border-muted"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {services.map((service, index) => {
              const Icon =
                (service.iconName && ICON_MAP[service.iconName]) || Compass;

              return (
                <motion.div
                  key={service._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  whileHover={{ y: -8 }}
                  className="bg-background rounded-3xl p-8 border border-muted shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  {/* Top Corner Accent Line */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-secondary via-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div>
                    {/* Icon & Badge */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-accent transition-colors">
                        <Icon className="w-7 h-7" />
                      </div>
                      {service.badge && (
                        <span className="text-xs font-bold px-3 py-1 bg-accent/20 text-primary rounded-full">
                          {service.badge}
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-xl font-bold text-primary mb-3 group-hover:text-secondary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                      {service.description}
                    </p>
                  </div>

                  {/* Link Action */}
                  <Link
                    href={service.linkUrl || "#"}
                    className="inline-flex items-center gap-2 text-sm font-bold text-primary group-hover:text-secondary transition-colors"
                  >
                    <span>Lihat Katalog</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* WHY CHOOSE US / VALUE PROPOSITION */}
        {!loading && advantages.length > 0 && (
          <div className="bg-primary rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
            {/* Subtle Accent Background Element */}
            <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-secondary/30">
              {advantages.map((feature, idx) => {
                const FIcon =
                  (feature.iconName && ICON_MAP[feature.iconName]) ||
                  ShieldCheck;

                return (
                  <div
                    key={feature._id}
                    className={`flex items-start gap-4 ${
                      idx !== 0 ? "pt-6 md:pt-0 md:pl-8" : ""
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center text-accent shrink-0">
                      <FIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white mb-1">
                        {feature.title}
                      </h4>
                      <p className="text-muted/80 text-xs leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
