"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Car, Bike, Phone, Menu, X, BookOpen } from "lucide-react";
import { Button } from "../ui/button";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isHomePage = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/paket-wisata", label: "Paket Wisata", icon: Compass },
    { href: "/sewa-mobil", label: "Sewa Mobil", icon: Car },
    { href: "/sewa-motor", label: "Sewa Motor", icon: Bike },
    { href: "/blog", label: "Blog", icon: BookOpen },
  ];

  // background style as page dan scroll
  const getNavbarBg = () => {
    if (!isHomePage) {
      // except home: bg-primary solid
      return "bg-primary text-white shadow-md py-3";
    }
    if (isScrolled) {
      // Home after scroll
      return "bg-primary/95 backdrop-blur-md text-white shadow-md py-3";
    }
    // home top: transparent
    return "bg-transparent text-white py-5";
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${getNavbarBg()}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl font-black tracking-tight text-white">
            junktrip<span className="text-accent">.id</span>
          </span>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 text-sm font-bold transition-colors ${
                  isActive ? "text-accent" : "text-white/80 hover:text-accent"
                }`}
              >
                <Icon className="w-4 h-4 text-accent" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* DESKTOP CTA BUTTON */}
        <div className="hidden md:block">
          <Link href="/contact">
            <Button
              size={"lg"}
              variant={"secondary"}
              className={"rounded-full font-bold text-xs px-6 cursor-pointer"}
            >
              <Phone className="w-3.5 h-3.5" />
              Hubungi Kami
            </Button>
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <Button
          size={"icon-xl"}
          variant={"ghost"}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-0 rounded-xl text-white transition-colors"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-primary border-t border-secondary/30 px-4 pt-4 pb-6 space-y-4 shadow-xl">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                    isActive
                      ? "bg-accent/20 text-accent"
                      : "text-white/90 hover:bg-secondary/30"
                  }`}
                >
                  <Icon className="w-4 h-4 text-accent" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <Link
            href="/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 bg-accent text-primary font-bold text-xs rounded-xl shadow-sm"
          >
            <Phone className="w-4 h-4" />
            <span>Hubungi Kami via WA</span>
          </Link>
        </div>
      )}
    </header>
  );
}
