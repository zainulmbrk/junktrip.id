import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

export default async function Footer() {
  // Kontak & sosial media diatur di Dashboard → Pengaturan Situs
  const site = await getSiteSettings();

  return (
    <footer className="bg-primary text-white/90 pt-12 pb-8 border-t border-secondary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-secondary/20">
          {/* COL 1: BRANDING */}
          <div className="space-y-4">
            <span className="text-2xl font-black tracking-tight text-white">
              junktrip<span className="text-accent">.id</span>
            </span>
            <p className="text-sm text-muted/80 leading-relaxed">
              Solusi perjalanan wisata komprehensif. Menyediakan paket tour
              pilihan serta layanan rental mobil & motor terpercaya.
            </p>

            {/* SOSMED ICONS (SVG INLINE) */}
            {(site.instagramUrl || site.facebookUrl) && (
              <div className="flex space-x-3 pt-2">
                {/* Instagram */}
                {site.instagramUrl && (
                  <Link
                    href={site.instagramUrl}
                    aria-label="Instagram"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-secondary/30 flex items-center justify-center text-white hover:text-accent hover:bg-secondary/50 transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </Link>
                )}

                {/* Facebook */}
                {site.facebookUrl && (
                  <Link
                    href={site.facebookUrl}
                    aria-label="Facebook"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-secondary/30 flex items-center justify-center text-white hover:text-accent hover:bg-secondary/50 transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.5 5H18V0h-3.808C10.592 0 9 1.583 9 4.615V8z" />
                    </svg>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* COL 2: NAVIGASI */}
          <div>
            <h3 className="text-accent font-semibold text-sm tracking-wider uppercase mb-4">
              Layanan
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link
                  href="/paket-wisata"
                  className="hover:text-accent transition-colors"
                >
                  Paket Wisata Populer
                </Link>
              </li>
              <li>
                <Link
                  href="/sewa-mobil"
                  className="hover:text-accent transition-colors"
                >
                  Sewa Mobil Lepas Kunci/Driver
                </Link>
              </li>
              <li>
                <Link
                  href="/sewa-motor"
                  className="hover:text-accent transition-colors"
                >
                  Sewa Motor Harian
                </Link>
              </li>
            </ul>
          </div>

          {/* COL 3: INFORMASI SEWA */}
          <div>
            <h3 className="text-accent font-semibold text-sm tracking-wider uppercase mb-4">
              Informasi
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link
                  href="/terms"
                  className="hover:text-accent transition-colors"
                >
                  Syarat & Ketentuan Sewa
                </Link>
              </li>
              <li>
                <Link
                  href="/how-to-order"
                  className="hover:text-accent transition-colors"
                >
                  Cara Pemesanan
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-accent transition-colors"
                >
                  FAQ (Tanya Jawab)
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-accent transition-colors"
                >
                  Blog Perjalanan
                </Link>
              </li>
            </ul>
          </div>

          {/* COL 4: KONTAK */}
          <div>
            <h3 className="text-accent font-semibold text-sm tracking-wider uppercase mb-4">
              Kontak Kami
            </h3>
            <ul className="space-y-3 text-sm text-muted">
              {site.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span>{site.address}</span>
                </li>
              )}
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-accent shrink-0" />
                <Link
                  href={`https://wa.me/${site.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                >
                  +{site.whatsappNumber}
                </Link>
              </li>
              {site.email && (
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-accent shrink-0" />
                  <Link
                    href={`mailto:${site.email}`}
                    className="hover:text-accent transition-colors break-all"
                  >
                    {site.email}
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-muted/70">
          <p>© {new Date().getFullYear()} junktrip.id. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Built for unforgettable journeys.</p>
        </div>
      </div>
    </footer>
  );
}
