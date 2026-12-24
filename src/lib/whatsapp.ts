import { sendGAEvent } from "@next/third-parties/google";
import { SITE_DEFAULT, toWaNumber } from "./site-settings-data";

/** Nomor bawaan. Nomor yang dipakai sebenarnya diatur di Dashboard → Pengaturan Situs. */
export const ADMIN_PHONE = SITE_DEFAULT.whatsappNumber;

let currentPhone = ADMIN_PHONE;

/**
 * Dipanggil oleh SiteSettingsProvider (di layout) setiap halaman dirender,
 * supaya semua tombol WhatsApp memakai nomor dari Pengaturan Situs.
 * Nilainya sama untuk semua pengunjung, jadi aman disimpan sebagai variabel modul.
 */
export const setWhatsAppNumber = (raw?: string) => {
  const n = toWaNumber(raw ?? "");
  if (n) currentPhone = n;
};

export const getWhatsAppNumber = () => currentPhone;

interface WhatsAppParams {
  phone?: string;
  category: "Wisata" | "Mobil" | "Motor" | "Pertanyaan Umum" | string;
  title: string;
  price?: string;
  date?: string;
}

export const createWhatsAppLink = ({
  phone,
  category,
  title,
  price,
  date,
}: WhatsAppParams) => {
  // 0878… / +62878… / 62878… semuanya jadi 62878… (wa.me wajib format internasional)
  const cleanPhone = toWaNumber(phone ?? currentPhone) || currentPhone;

  let message = `Halo Admin junktrip.id, saya ingin bertanya/pesan:\n\n`;
  message += `*Kategori:* ${category.toUpperCase()}\n`;
  message += `*Item:* ${title}\n`;
  if (price) message += `*Harga:* ${price}\n`;
  if (date) message += `*Tanggal/Durasi:* ${date}\n`;
  message += `\nApakah unit/paket ini masih tersedia?`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};

export const trackWhatsAppClick = (category: string, title: string) => {
  try {
    sendGAEvent("event", "click_whatsapp", {
      event_category: category,
      event_label: title,
    });
  } catch (error) {
    console.error("Gagal mengirim event GA:", error);
  }
};
