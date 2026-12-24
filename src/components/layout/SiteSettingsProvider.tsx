"use client";

import { createContext, useContext, type ReactNode } from "react";
import { setWhatsAppNumber } from "@/lib/whatsapp";
import { SITE_DEFAULT, type SiteSettings } from "@/lib/site-settings-data";

const Ctx = createContext<SiteSettings>(SITE_DEFAULT);

/**
 * Membagikan Pengaturan Situs ke seluruh komponen client dan mengatur nomor
 * untuk semua tombol WhatsApp. Dipasang sekali di layout.tsx.
 */
export default function SiteSettingsProvider({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: ReactNode;
}) {
  // Dijalankan sebelum anak-anaknya dirender (di server maupun di browser),
  // sehingga link WhatsApp langsung memakai nomor yang benar.
  setWhatsAppNumber(settings.whatsappNumber);
  return <Ctx.Provider value={settings}>{children}</Ctx.Provider>;
}

export const useSiteSettings = () => useContext(Ctx);
