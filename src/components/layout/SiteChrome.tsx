"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Menyembunyikan Navbar, Footer, dan pelacakan analytics website publik
 * di halaman /dashboard, supaya dashboard admin tampil bersih dan kunjungan
 * admin tidak ikut terhitung sebagai pengunjung.
 */
export default function SiteChrome({
  navbar,
  footer,
  analytics,
  children,
}: {
  navbar: ReactNode;
  footer: ReactNode;
  analytics?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const bare = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  return (
    <>
      {!bare && navbar}
      <main className="flex-grow">{children}</main>
      {!bare && footer}
      {!bare && analytics}
    </>
  );
}
