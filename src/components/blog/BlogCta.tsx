"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";

/** Kotak ajakan di akhir artikel: konsultasi via WhatsApp + tautan ke katalog. */
export default function BlogCta({ title }: { title: string }) {
  const waUrl = createWhatsAppLink({
    category: "Blog",
    title: `Tanya dari artikel: ${title}`,
  });

  const links = [
    { href: "/paket-wisata", label: "Lihat Paket Wisata" },
    { href: "/sewa-mobil", label: "Sewa Mobil" },
    { href: "/sewa-motor", label: "Sewa Motor" },
  ];

  return (
    <aside className="bg-gradient-to-br from-primary via-primary to-secondary rounded-3xl p-7 sm:p-10 text-white relative overflow-hidden shadow-xl">
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-accent/20 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 space-y-5">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Mau liburan tanpa ribet?
          </h2>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
            Konsultasikan rencana perjalanan Anda dengan tim junktrip.id. Kami
            bantu pilihkan paket wisata, mobil, atau motor yang paling cocok.
          </p>
        </div>

        <Link
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick("Blog", title)}
          className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-accent hover:bg-accent-hover text-primary font-bold text-sm rounded-2xl transition-all shadow-lg active:scale-95"
        >
          <MessageCircle className="w-5 h-5" />
          Konsultasi Gratis via WhatsApp
        </Link>

        <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-white transition-colors"
              >
                {l.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
