export const createWhatsAppLink = ({
  phone,
  category,
  title,
  price,
  date,
}: {
  phone: string;
  // Tambahkan 'Pertanyaan Umum' atau izinkan string bebas
  category: 'Wisata' | 'Mobil' | 'Motor' | 'Pertanyaan Umum' | string;
  title: string;
  price?: string;
  date?: string;
}) => {
  const cleanPhone = phone.replace(/[^0-9]/g, '');

  let message = `Halo Admin junktrip.id, saya ingin bertanya/pesan:\n\n`;
  message += `*Kategori:* ${category.toUpperCase()}\n`;
  message += `*Item:* ${title}\n`;
  if (price) message += `*Harga:* ${price}\n`;
  if (date) message += `*Tanggal/Durasi:* ${date}\n`;
  message += `\nApakah unit/paket ini masih tersedia?`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};