export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  location: string;
  duration: string;
  price: number;
  rating: number;
  image: string;
  badge?: string;
  // Properti tambahan untuk detail
  description?: string;
  highlights?: string[];
  includes?: string[];
  excludes?: string[];
  itinerary?: { day: string; title: string; detail: string }[];
}

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: "1",
    slug: "paket-bali-3d2n",
    title: "Exotic Bali Island & Beach Tour",
    location: "Bali",
    duration: "3 Hari 2 Malam",
    price: 1500000,
    rating: 4.9,
    badge: "Terpopuler",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    description:
      "Nikmati keindahan pulau Bali secara maksimal dalam waktu 3 Hari 2 Malam. Mulai dari keeksotisan pura di atas danau, pantai berpasir putih, hingga pertunjukan seni budaya yang memukau.",
    highlights: [
      "Sunset eksotis di Pura Tanah Lot",
      "Kunjungan ke Pura Ulun Danu Beratan Bedugul",
      "Eksplorasi Pantai Pandawa & Melasti",
      "Makan malam romantis Seafood di Jimbaran",
    ],
    includes: [
      "Transportasi AC Privat selama Tour",
      "Driver profesional merangkap Tour Guide",
      "Akomodasi Hotel 2 Malam (Bintang 3)",
      "Tiket masuk semua objek wisata",
      "Makan sesuai program + Air Mineral",
    ],
    excludes: [
      "Tiket Pesawat / PP ke Bali",
      "Pengeluaran Pribadi (Laundry, Souvenir)",
      "Tipping Driver & Guide (Sukarela)",
    ],
    itinerary: [
      {
        day: "Hari 1",
        title: "Penjemputan & Wisata Bali Selatan",
        detail: "Penjemputan di Bandara Ngurah Rai, eksplorasi Pantai Melasti, dilanjutkan sunset dinner di Jimbaran Beach.",
      },
      {
        day: "Hari 2",
        title: "Pesona Bedugul & Tanah Lot",
        detail: "Mengunjungi Pura Ulun Danu Beratan, Desa Penglipuran, dan menikmati pemandangan sunset memukau di Pura Tanah Lot.",
      },
      {
        day: "Hari 3",
        title: "Belanja Oleh-Oleh & Drop Airport",
        detail: "Berburu pusat oleh-oleh khas Bali (Krisna/Agung Bali) dan pengantaran kembali ke Bandara Ngurah Rai.",
      },
    ],
  },
  {
    id: "2",
    slug: "open-trip-labuan-bajo",
    title: "Sailing Komodo & Pink Beach",
    location: "Labuan Bajo",
    duration: "3 Hari 2 Malam",
    price: 3200000,
    rating: 5.0,
    badge: "Best Seller",
    image:
      "https://images.unsplash.com/photo-1735637042701-5ef24abee944?q=80&w=2340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    description:
      "Jelajahi keajaiban Taman Nasional Komodo dengan Kapal Phinisi. Rasakan pengalaman trekking Pulau Padar, snorkeling bersama Manta Ray, dan bersantai di Pink Beach.",
    highlights: [
      "Trekking sunrise di Pulau Padar",
      "Melihat Kadal Komodo langsung di habitat aslinya",
      "Berenang di pasir unik Pink Beach",
      "Snorkeling bersama Manta Ray di Manta Point",
    ],
    includes: [
      "Kapal Phinisi Living on Board (AC)",
      "Makan 7x selama pelayaran + Kopi/Teh free flow",
      "Alat Snorkeling & Life Jacket",
      "Dokumentasi Foto, Drone, & Go Pro",
    ],
    excludes: [
      "Tiket Masuk Taman Nasional Komodo",
      "Tiket Pesawat PP Labuan Bajo",
      "Tipping Crew Kapal",
    ],
    itinerary: [
      {
        day: "Hari 1",
        title: "Sailing & Sunset di Pulau Kelor",
        detail: "Penjemputan di meeting point, naik ke kapal Phinisi, trekking Pulau Kelor, dan sunset di Pulau Kalong.",
      },
      {
        day: "Hari 2",
        title: "Pulau Padar, Komodo & Pink Beach",
        detail: "Trekking Puncak Padar pagi hari, berjumpa Komodo di Pulau Rinca/Komodo, dan snorkeling di Pink Beach & Manta Point.",
      },
      {
        day: "Hari 3",
        title: "Pulau Kanawa & Return",
        detail: "Snorkeling santai di perairan jernih Pulau Kanawa sebelum kembali ke Pelabuhan Labuan Bajo.",
      },
    ],
  },
  {
    id: "3",
    slug: "explore-bromo-midnight",
    title: "Midnight Sunrise Bromo Tour",
    location: "Jawa Timur",
    duration: "1 Hari",
    price: 450000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1696884422016-16693dc4f18d?q=80&w=2340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    description:
      "Perjalanan kilat 1 hari berburu golden sunrise Bromo yang legendaris. Jelajahi kawah Bromo aktif, Lautan Pasir Berbisik, hingga Bukit Teletubbies.",
    highlights: [
      "Golden Sunrise di Penanjakan 1 / Kingkong Hill",
      "Pengalaman naik Jeep 4x4 melintasi lautan pasir",
      "Trekking ke bibir Kawah Aktif Bromo",
      "Foto di Savana Bukit Teletubbies & Pasir Berbisik",
    ],
    includes: [
      "Sewa Jeep 4x4 Bromo (PP)",
      "Driver Jeep berpengalaman",
      "Tiket Masuk Taman Nasional Bromo Tengger Semeru",
      "Masker & Air Mineral",
    ],
    excludes: [
      "Sewa Kuda di Bromo",
      "Makan & Pengeluaran Pribadi",
      "Pakaian hangat / Jaket tambahan",
    ],
    itinerary: [
      {
        day: "Midnight",
        title: "Penjemputan Malang/Surabaya",
        detail: "Penjemputan pukul 00.00 WIB dari hotel/stasiun, perjalanan menuju Rest Area Jeep Bromo.",
      },
      {
        day: "Pagi",
        title: "Sunrise & Kawah Bromo",
        detail: "Menikmati golden sunrise di Penanjakan, dilanjutkan trekking menuju Kawah Bromo dan Pura Luhur Poten.",
      },
      {
        day: "Siang",
        title: "Savana & Pengantaran Kembali",
        detail: "Eksplorasi Pasir Berbisik dan Bukit Teletubbies sebelum perjalanan kembali ke kota asal.",
      },
    ],
  },
];