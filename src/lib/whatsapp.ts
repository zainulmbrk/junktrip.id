import { sendGAEvent } from "@next/third-parties/google";

export const ADMIN_PHONE = "087839761812";

interface WhatsAppParams {
  phone?: string;
  category: "Wisata" | "Mobil" | "Motor" | "Pertanyaan Umum" | string;
  title: string;
  price?: string;
  date?: string;
}

export const createWhatsAppLink = ({
  phone = ADMIN_PHONE,
  category,
  title,
  price,
  date,
}: WhatsAppParams) => {
  const cleanPhone = phone.replace(/[^0-9]/g, "");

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