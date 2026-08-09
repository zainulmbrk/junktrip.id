export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  comment: string;
  rating: number;
  avatar: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "1",
    name: "Rian Hidayat",
    role: "Wisatawan dari Jakarta",
    comment: "Sewa mobil Avanza di junktrip.id beneran mulus! Kondisi mobil bersih banget, lepas kunci prosesnya cepat tanpa belit-belit.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "2",
    name: "Clarissa & Friends",
    role: "Open Trip Komodo",
    comment: "Sailing Labuan Bajo bareng Junktrip seru parah. Tour guide-nya ramah, dokumentasi bagus, dan admin WA-nya standby terus.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "3",
    name: "Dimas Anggara",
    role: "Sewa Motor Solo Traveler",
    comment: "Sewa NMAX buat keliling seharian, helmnya wangi dan dapat jas hujan 2 pasang. Antar jemput unit tepat waktu di hotel!",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
  },
];

export const FAQS: FAQItem[] = [
  {
    id: "faq-1",
    question: "Bagaimana cara melakukan pemesanan?",
    answer: "Sangat mudah! Pilih paket tour atau kendaraan yang kamu inginkan, klik tombol 'Book WA', dan kamu bakal langsung tersambung ke WhatsApp Admin kami dengan format pesan otomatis.",
  },
  {
    id: "faq-2",
    question: "Apa saja syarat sewa mobil/motor Lepas Kunci?",
    answer: "Persyaratan umum meliputi foto KTP asli, SIM A/C yang masih berlaku, serta akun media sosial aktif atau bukti booking penginapan/tiket pesawat.",
  },
  {
    id: "faq-3",
    question: "Apakah bisa request itinerary khusus (Private Trip)?",
    answer: "Bisa banget! Kamu bisa diskusi langsung via WA untuk kustomisasi destinasi, durasi, hingga jenis armada sesuai budget dan rombonganmu.",
  },
  {
    id: "faq-4",
    question: "Bagaimana sistem pembayaran dan pelunasannya?",
    answer: "Cukup bayar DP (Down Payment) sesuai kesepakatan untuk mengamankan slot/armada. Pelunasan bisa dilakukan saat penyerahan unit atau H-1 keberangkatan tour.",
  },
];