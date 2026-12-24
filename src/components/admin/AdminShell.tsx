"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { RESOURCES } from "@/lib/admin/config";
import { RESOURCE_ICONS } from "./icons";

const GROUPS = [
  "Katalog",
  "Blog",
  "Konten Beranda",
  "Halaman Informasi",
  "Pengaturan",
] as const;

export default function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // tutup drawer mobile setiap pindah halaman
  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/dashboard/login");
    router.refresh();
  }

  const navItem = (active: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors ${
      active
        ? "bg-accent/20 text-accent"
        : "text-white/80 hover:bg-secondary/30 hover:text-white"
    }`;

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10">
        <Link
          href="/dashboard"
          className="text-xl font-black tracking-tight text-white"
        >
          junktrip<span className="text-accent">.id</span>
        </Link>
        <p className="text-[11px] uppercase tracking-widest text-white/50 mt-0.5 font-semibold">
          Dashboard Admin
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <Link href="/dashboard" className={navItem(pathname === "/dashboard")}>
          <LayoutDashboard className="w-4 h-4" />
          Ringkasan
        </Link>
        <Link
          href="/dashboard/analitik"
          className={navItem(pathname.startsWith("/dashboard/analitik"))}
        >
          <Activity className="w-4 h-4" />
          Analitik
        </Link>

        {GROUPS.map((group) => (
          <div key={group} className="space-y-1">
            <p className="px-3 text-[10px] font-bold tracking-widest uppercase text-white/40">
              {group}
            </p>
            {RESOURCES.filter((r) => r.group === group).map((r) => {
              const Icon = RESOURCE_ICONS[r.key];
              const active = pathname.startsWith(`/dashboard/${r.key}`);
              return (
                <Link
                  key={r.key}
                  href={`/dashboard/${r.key}`}
                  className={navItem(active)}
                >
                  {Icon && <Icon className="w-4 h-4 text-accent" />}
                  {r.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={navItem(false)}
        >
          <ExternalLink className="w-4 h-4" />
          Lihat website
        </Link>
        <button
          type="button"
          onClick={logout}
          className={`${navItem(false)} w-full cursor-pointer`}
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
        <p
          className="px-3 pt-1 text-[11px] text-white/40 truncate"
          title={email}
        >
          {email}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Sidebar desktop */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-primary">
        {sidebar}
      </aside>

      {/* Top bar mobile */}
      <header className="lg:hidden sticky top-0 z-40 bg-primary text-white flex items-center justify-between px-4 h-14 shadow-md">
        <Link href="/dashboard" className="text-lg font-black tracking-tight">
          junktrip<span className="text-accent">.id</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 cursor-pointer"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Drawer mobile */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-30 pt-14">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <aside className="relative w-72 max-w-[85%] h-full bg-primary">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <div className="px-4 sm:px-8 py-6 sm:py-10">{children}</div>
      </div>
    </div>
  );
}
