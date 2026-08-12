"use client";

import { motion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import Link from "next/link";

export default function CTABanner() {
  const waUrl = createWhatsAppLink({
    category: "Pertanyaan Umum",
    title: "Konsultasi Rencana Liburan / Sewa Armada",
  });

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-br from-primary via-primary to-secondary rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-2xl border border-secondary/20"
        >
          {/* Background Decorative Circles */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-accent/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-secondary/30 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 text-center lg:text-left max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/20 text-accent text-xs font-bold tracking-wider uppercase backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Siap Untuk Petualangan Baru?</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
                Rencanakan Liburan Impianmu Bersama Junktrip
              </h2>

              <p className="text-muted/90 text-sm sm:text-base leading-relaxed">
                Dapatkan penawaran harga terbaik untuk paket tour eksklusif,
                sewa mobil matic/manual, dan sewa motor praktis tanpa kendala.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 shrink-0 w-full sm:w-auto">
              <Link
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick(
                    "Pertanyaan Umum",
                    "Konsultasi Gratis (CTA Banner)",
                  )
                }
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-accent hover:bg-accent-hover text-primary font-bold text-sm rounded-2xl transition-all shadow-lg shadow-accent/20 active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Konsultasi Gratis via WA</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
