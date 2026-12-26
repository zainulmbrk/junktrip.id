import { BLOG_CATEGORIES, categoryLabel } from "@/lib/blog/categories";

/**
 * Definisi semua resource yang bisa dikelola lewat dashboard.
 * File ini dipakai oleh server (validasi) DAN client (form), jadi
 * JANGAN import apa pun yang khusus server di sini.
 */

export type AnyDoc = Record<string, any>;
export type FormValues = Record<string, any>;

export type Option = { value: string; label: string };

export type FieldType =
  | "string"
  | "text"
  | "number"
  | "select"
  | "lines" // array string, satu poin per baris
  | "image"
  | "gallery"
  | "slug"
  | "priceTable"
  | "itinerary"
  | "date" // tanggal (YYYY-MM-DD)
  | "richtext"; // editor visual, tersimpan sebagai HTML

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  options?: Option[]; // select
  suggestions?: string[]; // string -> datalist
  min?: number;
  max?: number;
  step?: number;
  rows?: number; // text
  maxLength?: number; // string/text: batas karakter (ditolak jika lebih)
  kind?: "phone" | "email" | "url"; // string: validasi & normalisasi khusus
  default?: unknown;
  prefix?: string; // number, misal "Rp"
  half?: boolean; // lebar setengah di layar besar
  autoNumber?: boolean; // isi otomatis (urutan terakhir + 1) untuk data baru
}

export interface ResourceDef {
  key: string; // dipakai di URL dashboard
  type: string; // _type di Sanity
  label: string;
  singular: string;
  group:
    | "Pesanan"
    | "Katalog"
    | "Blog"
    | "Konten Beranda"
    | "Halaman Informasi"
    | "Pengaturan";
  /**
   * Dokumen tunggal (hanya satu di seluruh website, mis. Hero beranda).
   * Tidak punya daftar/tambah/hapus: dashboard langsung membuka form edit.
   */
  singleton?: { id: string };
  /**
   * Dokumen dibuat dengan _id "<prefix>.<uuid>". ID yang mengandung titik bersifat
   * PRIVAT di Sanity: tidak bisa dibaca publik tanpa token (cocok untuk data pelanggan).
   */
  privateIdPrefix?: string;
  description: string;
  orderBy: string; // klausa GROQ order()
  publicPath?: string;
  /** Halaman website yang di-cache dan perlu disegarkan setiap data ini berubah. */
  revalidate?: Array<{ path: string; type?: "page" | "layout" }>;
  fields: FieldDef[];
  titleOf: (doc: AnyDoc) => string;
  subtitleOf?: (doc: AnyDoc) => string;
}

const rp = (n: unknown) =>
  `Rp ${Number(n ?? 0).toLocaleString("id-ID")}`;

const join = (parts: Array<string | null | undefined | false>) =>
  parts.filter(Boolean).join(" · ");

const ICONS_SERVICE: Option[] = [
  { value: "Compass", label: "Compass (tour)" },
  { value: "Car", label: "Car (mobil)" },
  { value: "Bike", label: "Bike (motor)" },
  { value: "ShieldCheck", label: "ShieldCheck (aman)" },
  { value: "Tag", label: "Tag (harga)" },
  { value: "Clock", label: "Clock (waktu)" },
];

const AVAILABILITY: Option[] = [
  { value: "tersedia", label: "Tersedia" },
  { value: "disewa", label: "Sedang Disewa" },
  { value: "perawatan", label: "Dalam Perawatan" },
];

const statusText = (v: unknown) =>
  v === "disewa" ? "Sedang disewa" : v === "perawatan" ? "Perawatan" : "";

const TRANSMISSION: Option[] = [
  { value: "Automatic", label: "Automatic (Matic)" },
  { value: "Manual", label: "Manual" },
];

const BOOKING_SERVICE: Option[] = [
  { value: "paket-wisata", label: "Paket Wisata" },
  { value: "sewa-mobil", label: "Sewa Mobil" },
  { value: "sewa-motor", label: "Sewa Motor" },
  { value: "lainnya", label: "Lainnya" },
];

const BOOKING_STATUS: Option[] = [
  { value: "baru", label: "Baru (tanya-tanya)" },
  { value: "dp", label: "Sudah DP" },
  { value: "lunas", label: "Lunas" },
  { value: "selesai", label: "Selesai" },
  { value: "batal", label: "Batal" },
];

const BOOKING_SOURCE: Option[] = [
  { value: "instagram", label: "Instagram" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "google", label: "Google" },
  { value: "website", label: "Website" },
  { value: "rekomendasi", label: "Rekomendasi teman" },
  { value: "lainnya", label: "Lainnya" },
];

const optLabel = (opts: Option[], v: unknown) =>
  opts.find((o) => o.value === v)?.label ?? "";

const fmtDay = (iso: unknown) =>
  typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

export const RESOURCES: ResourceDef[] = [
  // ---------------------------------------------------------------- PESANAN
  {
    key: "pesanan",
    type: "booking",
    label: "Pesanan",
    singular: "pesanan",
    group: "Pesanan",
    description:
      "Catatan pesanan dari WhatsApp. Data ini privat, tidak tampil di website.",
    orderBy: "_createdAt desc",
    privateIdPrefix: "pesanan",
    titleOf: (d) => d.name ?? "(tanpa nama)",
    subtitleOf: (d) =>
      join([
        optLabel(BOOKING_STATUS, d.status),
        optLabel(BOOKING_SERVICE, d.service),
        d.item,
        fmtDay(d.startDate),
        d.total != null && rp(d.total),
      ]),
    fields: [
      {
        name: "name",
        label: "Nama Pelanggan",
        type: "string",
        required: true,
        half: true,
      },
      {
        name: "phone",
        label: "Nomor WhatsApp",
        type: "string",
        kind: "phone",
        half: true,
        placeholder: "0878xxxxxxx",
      },
      {
        name: "service",
        label: "Jenis Layanan",
        type: "select",
        required: true,
        half: true,
        options: BOOKING_SERVICE,
        default: "paket-wisata",
      },
      {
        name: "item",
        label: "Paket / Unit",
        type: "string",
        half: true,
        placeholder: "Tour Lombok 3 Hari 2 Malam",
      },
      { name: "startDate", label: "Tanggal Mulai", type: "date", half: true },
      { name: "endDate", label: "Tanggal Selesai", type: "date", half: true },
      {
        name: "pax",
        label: "Jumlah Orang",
        type: "number",
        half: true,
        min: 1,
        step: 1,
      },
      {
        name: "total",
        label: "Total Harga",
        type: "number",
        half: true,
        prefix: "Rp",
        min: 0,
        step: 1000,
      },
      {
        name: "paid",
        label: "Sudah Dibayar",
        type: "number",
        half: true,
        prefix: "Rp",
        min: 0,
        step: 1000,
        help: "DP / pelunasan yang sudah diterima.",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        half: true,
        options: BOOKING_STATUS,
        default: "baru",
      },
      {
        name: "source",
        label: "Tahu junktrip dari",
        type: "select",
        options: BOOKING_SOURCE,
        help: "Berguna untuk tahu promosi mana yang paling menghasilkan pesanan.",
      },
      {
        name: "notes",
        label: "Catatan",
        type: "text",
        rows: 4,
        placeholder: "Titik jemput, hotel, permintaan khusus, dll.",
      },
    ],
  },
  // ---------------------------------------------------------------- KATALOG
  {
    key: "paket-wisata",
    type: "tour",
    label: "Paket Wisata",
    singular: "paket wisata",
    group: "Katalog",
    description: "Open trip, private trip, honeymoon, dan paket lainnya.",
    orderBy: "_createdAt desc",
    revalidate: [
      { path: "/" },
      { path: "/paket-wisata" },
      { path: "/paket-wisata/[slug]", type: "page" },
      { path: "/sitemap.xml" },
    ],
    publicPath: "/paket-wisata",
    titleOf: (d) => d.title ?? "(tanpa judul)",
    subtitleOf: (d) =>
      join([
        d.location,
        d.duration,
        d.price != null && `mulai ${rp(d.price)}`,
      ]),
    fields: [
      {
        name: "title",
        label: "Nama Paket Wisata",
        type: "string",
        required: true,
        placeholder: "Labuan Bajo 3 Hari 2 Malam",
      },
      {
        name: "slug",
        label: "Slug (URL)",
        type: "slug",
        required: true,
        help: "Alamat halaman: /paket-wisata/<slug>. Sebaiknya tidak diubah setelah link dibagikan.",
      },
      {
        name: "badge",
        label: "Badge",
        type: "string",
        half: true,
        placeholder: "Terpopuler / Open Trip",
      },
      {
        name: "location",
        label: "Lokasi Destinasi",
        type: "string",
        required: true,
        half: true,
        placeholder: "Labuan Bajo, NTT",
      },
      {
        name: "duration",
        label: "Durasi",
        type: "string",
        required: true,
        half: true,
        placeholder: "3 Hari 2 Malam",
        help: 'Untuk day trip tulis "1 Hari" — filter durasi di web membaca teks ini.',
      },
      {
        name: "price",
        label: "Harga Mulai Dari",
        type: "number",
        required: true,
        half: true,
        prefix: "Rp",
        min: 0,
        step: 1000,
        help: "Tampil di kartu paket dan jadi harga awal di halaman detail.",
      },
      {
        name: "rating",
        label: "Rating (1-5)",
        type: "number",
        half: true,
        min: 1,
        max: 5,
        step: 0.1,
        default: 5,
      },
      {
        name: "image",
        label: "Foto Sampul Utama",
        type: "image",
        required: true,
      },
      {
        name: "description",
        label: "Tentang Paket Wisata Ini",
        type: "text",
        rows: 5,
      },
      {
        name: "highlights",
        label: "Daya Tarik Utama",
        type: "lines",
        help: "Satu poin per baris.",
      },
      {
        name: "includes",
        label: "Sudah Termasuk",
        type: "lines",
        help: "Satu poin per baris.",
      },
      {
        name: "excludes",
        label: "Belum Termasuk",
        type: "lines",
        help: "Satu poin per baris.",
      },
      { name: "gallery", label: "Galeri Foto", type: "gallery" },
      {
        name: "priceTable",
        label: "Daftar Harga (per jumlah peserta / hotel)",
        type: "priceTable",
      },
      {
        name: "itinerary",
        label: "Rencana Perjalanan (Itinerary)",
        type: "itinerary",
      },
      {
        name: "seoTitle",
        label: "Judul SEO (opsional)",
        type: "string",
        maxLength: 70,
        help: "Judul yang tampil di Google. Kosong = otomatis \"Nama Paket | junktrip.id\". Ideal maksimal 60 karakter.",
      },
      {
        name: "seoDescription",
        label: "Deskripsi SEO (opsional)",
        type: "text",
        rows: 2,
        maxLength: 200,
        help: "Kosong = diambil dari \"Tentang Paket Wisata Ini\". Ideal 140–160 karakter.",
      },
    ],
  },
  {
    key: "sewa-mobil",
    type: "car",
    label: "Sewa Mobil",
    singular: "mobil",
    group: "Katalog",
    description: "Armada mobil untuk disewa harian.",
    orderBy: "_createdAt desc",
    revalidate: [{ path: "/sewa-mobil" }],
    publicPath: "/sewa-mobil",
    titleOf: (d) => d.title ?? "(tanpa nama)",
    subtitleOf: (d) =>
      join([
        d.brand,
        d.transmission,
        d.seats && `${d.seats} kursi`,
        d.pricePerDay != null && `${rp(d.pricePerDay)}/hari`,
        statusText(d.availability),
      ]),
    fields: [
      {
        name: "title",
        label: "Nama Mobil",
        type: "string",
        required: true,
        placeholder: "Toyota Avanza 2023",
      },
      {
        name: "brand",
        label: "Brand / Merek",
        type: "string",
        half: true,
        placeholder: "Toyota",
      },
      {
        name: "pricePerDay",
        label: "Harga per Hari",
        type: "number",
        required: true,
        half: true,
        prefix: "Rp",
        min: 0,
        step: 1000,
      },
      {
        name: "transmission",
        label: "Transmisi",
        type: "select",
        required: true,
        half: true,
        options: TRANSMISSION,
      },
      {
        name: "seats",
        label: "Jumlah Kursi",
        type: "number",
        half: true,
        min: 1,
        step: 1,
      },
      {
        name: "features",
        label: "Fitur / Fasilitas",
        type: "lines",
        help: 'Satu poin per baris. Filter "Tipe Layanan" di beranda mencari kata: driver / sopir, lepas kunci / self drive, vip / mewah — tulis salah satunya bila relevan.',
      },
      {
        name: "availability",
        label: "Status Unit",
        type: "select",
        options: AVAILABILITY,
        default: "tersedia",
        help: "\"Sedang Disewa\" / \"Dalam Perawatan\" menampilkan label di kartu dan memindahkan unit ke urutan bawah. Tombol Pesan WA tetap aktif.",
      },
      { name: "image", label: "Foto Mobil", type: "image", required: true },
    ],
  },
  {
    key: "sewa-motor",
    type: "motorbike",
    label: "Sewa Motor",
    singular: "motor",
    group: "Katalog",
    description: "Armada motor untuk disewa harian.",
    orderBy: "_createdAt desc",
    revalidate: [{ path: "/sewa-motor" }],
    publicPath: "/sewa-motor",
    titleOf: (d) => d.title ?? "(tanpa nama)",
    subtitleOf: (d) =>
      join([
        d.brand,
        d.transmission,
        d.pricePerDay != null && `${rp(d.pricePerDay)}/hari`,
        statusText(d.availability),
      ]),
    fields: [
      {
        name: "title",
        label: "Nama Motor",
        type: "string",
        required: true,
        placeholder: "Yamaha NMAX 155",
      },
      {
        name: "brand",
        label: "Brand / Merek",
        type: "string",
        half: true,
        placeholder: "Yamaha",
      },
      {
        name: "pricePerDay",
        label: "Harga per Hari",
        type: "number",
        required: true,
        half: true,
        prefix: "Rp",
        min: 0,
        step: 1000,
      },
      {
        name: "transmission",
        label: "Transmisi",
        type: "select",
        required: true,
        options: [
          { value: "Automatic", label: "Automatic (Matic)" },
          { value: "Manual", label: "Manual / Kopling" },
        ],
      },
      {
        name: "features",
        label: "Fasilitas",
        type: "lines",
        help: 'Satu poin per baris (Helm, Jas Hujan, dll). Filter "Tipe Motor" di beranda mencari kata: matic / automatic, big scooter / nmax / pcx, manual / trail.',
      },
      {
        name: "availability",
        label: "Status Unit",
        type: "select",
        options: AVAILABILITY,
        default: "tersedia",
        help: "\"Sedang Disewa\" / \"Dalam Perawatan\" menampilkan label di kartu dan memindahkan unit ke urutan bawah. Tombol Pesan WA tetap aktif.",
      },
      { name: "image", label: "Foto Motor", type: "image", required: true },
    ],
  },

  // ------------------------------------------------------------------- BLOG
  {
    key: "blog",
    type: "post",
    label: "Blog",
    singular: "artikel",
    group: "Blog",
    description:
      "Artikel tips, itinerary, dan panduan wisata. Bagus untuk SEO (muncul di Google).",
    orderBy: "publishedAt desc, _createdAt desc",
    publicPath: "/blog",
    revalidate: [
      { path: "/blog" },
      { path: "/blog/[slug]", type: "page" },
      { path: "/blog/kategori/[kategori]", type: "page" },
      { path: "/sitemap.xml" },
    ],
    titleOf: (d) => d.title ?? "(tanpa judul)",
    subtitleOf: (d) =>
      join([
        d.status === "published" ? "Terbit" : "Draf",
        categoryLabel(d.category),
        d.publishedAt,
      ]),
    fields: [
      {
        name: "title",
        label: "Judul Artikel",
        type: "string",
        required: true,
        maxLength: 120,
        placeholder: "Itinerary 3 Hari 2 Malam di Lombok untuk Pemula",
        help: "Judul yang jelas dan memuat kata yang dicari orang di Google.",
      },
      {
        name: "slug",
        label: "Slug (URL)",
        type: "slug",
        required: true,
        help: "Alamat artikel: /blog/<slug>. Jangan diubah setelah artikel terbit atau link yang sudah dibagikan akan rusak.",
      },
      {
        name: "category",
        label: "Kategori",
        type: "select",
        required: true,
        half: true,
        options: BLOG_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        half: true,
        default: "draft",
        options: [
          { value: "published", label: "Terbit (tampil di website)" },
          { value: "draft", label: "Draf (belum tampil)" },
        ],
        help: "Pilih Draf kalau artikel belum selesai.",
      },
      {
        name: "publishedAt",
        label: "Tanggal Terbit",
        type: "date",
        required: true,
        half: true,
        default: "today",
      },
      {
        name: "author",
        label: "Penulis",
        type: "string",
        half: true,
        maxLength: 80,
        placeholder: "Tim junktrip.id",
        help: "Kosongkan untuk memakai nama junktrip.id.",
      },
      {
        name: "coverImage",
        label: "Gambar Sampul",
        type: "image",
        help: "Disarankan landscape 16:9. Dipakai di daftar blog dan saat link dibagikan ke WhatsApp/Facebook.",
      },
      {
        name: "coverAlt",
        label: "Deskripsi Gambar Sampul",
        type: "string",
        maxLength: 150,
        placeholder: "Pantai Kuta Mandalika saat matahari terbenam",
        help: "Tulis apa yang tampak di gambar. Membantu SEO dan pembaca layar. Kosong = pakai judul.",
      },
      {
        name: "excerpt",
        label: "Ringkasan",
        type: "text",
        required: true,
        rows: 3,
        maxLength: 300,
        help: "1–2 kalimat. Tampil di daftar blog dan jadi deskripsi di Google bila Deskripsi SEO kosong (ideal 120–160 karakter).",
      },
      {
        name: "body",
        label: "Isi Artikel",
        type: "richtext",
        required: true,
        help: "Gunakan Judul Bagian (H2) untuk membagi artikel. Daftar isi dibuat otomatis jika ada 3 bagian atau lebih.",
      },
      {
        name: "seoTitle",
        label: "Judul SEO (opsional)",
        type: "string",
        maxLength: 70,
        help: "Judul yang tampil di Google. Kosong = pakai judul artikel. Ideal maksimal 60 karakter.",
      },
      {
        name: "seoDescription",
        label: "Deskripsi SEO (opsional)",
        type: "text",
        rows: 2,
        maxLength: 200,
        help: "Kosong = pakai ringkasan. Ideal 140–160 karakter.",
      },
    ],
  },

  // -------------------------------------------------------- KONTEN BERANDA
  {
    key: "hero",
    type: "heroSection",
    label: "Hero Beranda",
    singular: "Hero",
    group: "Konten Beranda",
    singleton: { id: "heroSection" },
    description:
      "Bagian paling atas halaman beranda: judul, deskripsi, angka statistik, dan gambar latar.",
    orderBy: "_id",
    publicPath: "/",
    revalidate: [{ path: "/" }],
    titleOf: (d) => d.titleBefore ?? "Hero Beranda",
    fields: [
      {
        name: "badge",
        label: "Label Kecil (di atas judul)",
        type: "string",
        maxLength: 60,
        default: "Jelajahi Keindahan Indonesia",
        help: "Teks pendek dalam kapsul kuning. Kosongkan untuk menyembunyikan.",
      },
      {
        name: "titleBefore",
        label: "Judul Utama",
        type: "string",
        required: true,
        maxLength: 80,
        default: "Liburan Tanpa Ribet Bersama",
        help: "Bagian judul yang berwarna putih.",
      },
      {
        name: "titleHighlight",
        label: "Kata yang Disorot (warna kuning)",
        type: "string",
        maxLength: 40,
        default: "junktrip.id",
        help: "Tampil di belakang judul utama, dengan garis bawah. Boleh dikosongkan.",
      },
      {
        name: "description",
        label: "Deskripsi",
        type: "text",
        required: true,
        rows: 3,
        maxLength: 300,
        default:
          "Paket tour pilihan, rental mobil nyaman, hingga sewa motor harian. Semua kebutuhan tripmu ada di sini dengan proses booking cepat via WhatsApp.",
      },
      {
        name: "backgroundImage",
        label: "Gambar Latar",
        type: "image",
        help: "Disarankan landscape, lebar minimal 1600 px. Kosong = memakai gambar bawaan website.",
      },
      {
        name: "backgroundAlt",
        label: "Deskripsi Gambar Latar",
        type: "string",
        maxLength: 150,
        default: "junktrip.id travel background",
        help: "Untuk pembaca layar dan SEO.",
      },
      { name: "stat1Value", label: "Angka 1", type: "string", maxLength: 12, half: true, default: "50+" },
      { name: "stat1Label", label: "Keterangan 1", type: "string", maxLength: 40, half: true, default: "Destinasi Tour" },
      { name: "stat2Value", label: "Angka 2", type: "string", maxLength: 12, half: true, default: "100+" },
      { name: "stat2Label", label: "Keterangan 2", type: "string", maxLength: 40, half: true, default: "Armada Ready" },
      { name: "stat3Value", label: "Angka 3", type: "string", maxLength: 12, half: true, default: "24/7" },
      {
        name: "stat3Label",
        label: "Keterangan 3",
        type: "string",
        maxLength: 40,
        half: true,
        default: "Layanan WA Admin",
        help: "Angka + keterangan yang dikosongkan tidak ditampilkan.",
      },
    ],
  },

  {
    key: "testimoni",
    type: "testimonial",
    label: "Testimoni",
    singular: "testimoni",
    group: "Konten Beranda",
    description: "Beranda menampilkan 6 testimoni terbaru.",
    orderBy: "_createdAt desc",
    revalidate: [{ path: "/" }],
    titleOf: (d) => d.name ?? "(tanpa nama)",
    subtitleOf: (d) =>
      join([d.role, d.rating && `★ ${d.rating}`, d.review?.slice(0, 80)]),
    fields: [
      {
        name: "name",
        label: "Nama Pelanggan",
        type: "string",
        required: true,
        half: true,
      },
      {
        name: "role",
        label: "Kota / Profesi",
        type: "string",
        half: true,
        placeholder: "Jakarta, Tourist",
      },
      {
        name: "review",
        label: "Isi Ulasan",
        type: "text",
        required: true,
        rows: 4,
      },
      {
        name: "rating",
        label: "Rating (1-5)",
        type: "number",
        half: true,
        min: 1,
        max: 5,
        step: 1,
        default: 5,
      },
      { name: "avatar", label: "Foto Pelanggan", type: "image" },
    ],
  },
  {
    key: "layanan",
    type: "service",
    label: "Layanan Utama",
    singular: "layanan",
    group: "Konten Beranda",
    description: "Kartu layanan di bagian tengah beranda.",
    orderBy: "order asc",
    revalidate: [{ path: "/" }],
    titleOf: (d) => d.title ?? "(tanpa judul)",
    subtitleOf: (d) => join([d.badge, d.linkUrl]),
    fields: [
      {
        name: "title",
        label: "Judul Layanan",
        type: "string",
        required: true,
      },
      {
        name: "badge",
        label: "Badge",
        type: "string",
        half: true,
        placeholder: "Populer / Lengkap / Praktis",
      },
      {
        name: "iconName",
        label: "Icon",
        type: "select",
        half: true,
        options: ICONS_SERVICE,
        default: "Compass",
      },
      {
        name: "description",
        label: "Deskripsi Singkat",
        type: "text",
        required: true,
        rows: 3,
      },
      {
        name: "linkUrl",
        label: "Link Tujuan",
        type: "string",
        required: true,
        half: true,
        suggestions: ["/paket-wisata", "/sewa-mobil", "/sewa-motor"],
        placeholder: "/paket-wisata",
      },
      {
        name: "order",
        label: "Urutan Tampil",
        type: "number",
        half: true,
        step: 1,
        autoNumber: true,
        default: 1,
      },
    ],
  },
  {
    key: "keunggulan",
    type: "advantage",
    label: "Keunggulan",
    singular: "keunggulan",
    group: "Konten Beranda",
    description: 'Panel biru "Kenapa pilih kami" di beranda.',
    orderBy: "order asc",
    revalidate: [{ path: "/" }],
    titleOf: (d) => d.title ?? "(tanpa judul)",
    subtitleOf: (d) => d.description?.slice(0, 90) ?? "",
    fields: [
      {
        name: "title",
        label: "Judul Keunggulan",
        type: "string",
        required: true,
      },
      {
        name: "iconName",
        label: "Icon",
        type: "select",
        half: true,
        options: ICONS_SERVICE,
        default: "ShieldCheck",
      },
      {
        name: "order",
        label: "Urutan Tampil",
        type: "number",
        half: true,
        step: 1,
        autoNumber: true,
        default: 1,
      },
      {
        name: "description",
        label: "Deskripsi Singkat",
        type: "text",
        required: true,
        rows: 2,
      },
    ],
  },

  // ------------------------------------------------------ HALAMAN INFORMASI
  {
    key: "faq",
    type: "faq",
    label: "FAQ",
    singular: "FAQ",
    group: "Halaman Informasi",
    description: "Tampil di beranda dan halaman /faq.",
    orderBy: "order asc",
    revalidate: [{ path: "/" }],
    publicPath: "/faq",
    titleOf: (d) => d.question ?? "(tanpa pertanyaan)",
    subtitleOf: (d) => d.answer?.slice(0, 100) ?? "",
    fields: [
      {
        name: "question",
        label: "Pertanyaan",
        type: "string",
        required: true,
      },
      {
        name: "answer",
        label: "Jawaban",
        type: "text",
        required: true,
        rows: 5,
      },
      {
        name: "order",
        label: "Urutan Tampil",
        type: "number",
        half: true,
        step: 1,
        autoNumber: true,
        default: 1,
      },
    ],
  },
  {
    key: "syarat-ketentuan",
    type: "terms",
    label: "Syarat & Ketentuan",
    singular: "kelompok syarat",
    group: "Halaman Informasi",
    description: "Tiap kelompok punya judul dan daftar poin.",
    orderBy: "order asc",
    publicPath: "/terms",
    titleOf: (d) => d.title ?? "(tanpa judul)",
    subtitleOf: (d) => `${d.items?.length ?? 0} poin`,
    fields: [
      {
        name: "title",
        label: "Judul Kelompok",
        type: "string",
        required: true,
        placeholder: "Persyaratan Identitas",
      },
      {
        name: "iconName",
        label: "Icon",
        type: "select",
        half: true,
        default: "ShieldCheck",
        options: [
          { value: "ShieldCheck", label: "ShieldCheck" },
          { value: "FileText", label: "FileText" },
          { value: "AlertCircle", label: "AlertCircle" },
        ],
      },
      {
        name: "order",
        label: "Urutan Tampil",
        type: "number",
        half: true,
        step: 1,
        autoNumber: true,
        default: 1,
      },
      {
        name: "items",
        label: "Daftar Poin Ketentuan",
        type: "lines",
        required: true,
        help: "Satu poin per baris.",
      },
    ],
  },
  {
    key: "cara-pemesanan",
    type: "howToOrder",
    label: "Cara Pemesanan",
    singular: "langkah",
    group: "Halaman Informasi",
    description: "Langkah-langkah pemesanan di halaman /how-to-order.",
    orderBy: "stepNumber asc",
    publicPath: "/how-to-order",
    titleOf: (d) => `${d.stepNumber ?? "?"}. ${d.title ?? "(tanpa judul)"}`,
    subtitleOf: (d) => d.description?.slice(0, 100) ?? "",
    fields: [
      {
        name: "stepNumber",
        label: "Nomor Langkah",
        type: "number",
        required: true,
        half: true,
        min: 1,
        step: 1,
        autoNumber: true,
      },
      {
        name: "iconName",
        label: "Icon",
        type: "select",
        half: true,
        default: "Search",
        options: [
          { value: "Search", label: "Search" },
          { value: "MessageSquare", label: "MessageSquare" },
          { value: "CalendarCheck", label: "CalendarCheck" },
          { value: "Car", label: "Car" },
        ],
      },
      {
        name: "title",
        label: "Judul Langkah",
        type: "string",
        required: true,
        placeholder: "Pilih Armada / Paket",
      },
      {
        name: "description",
        label: "Deskripsi Penjelasan",
        type: "text",
        required: true,
        rows: 3,
      },
    ],
  },

  // -------------------------------------------------------------- PENGATURAN
  {
    key: "pengaturan-situs",
    type: "siteSettings",
    label: "Pengaturan Situs",
    singular: "pengaturan",
    group: "Pengaturan",
    singleton: { id: "siteSettings" },
    description:
      "Kontak dan sosial media yang tampil di Footer, halaman Hubungi Kami, dan tombol WhatsApp di seluruh website.",
    orderBy: "_id",
    publicPath: "/contact",
    revalidate: [{ path: "/", type: "layout" }],
    titleOf: () => "Pengaturan Situs",
    fields: [
      {
        name: "whatsappNumber",
        label: "Nomor WhatsApp Admin",
        type: "string",
        kind: "phone",
        required: true,
        maxLength: 20,
        default: "6287839761812",
        help: "Dipakai semua tombol WhatsApp. Boleh ditulis 0878… atau +62878…, otomatis diubah ke format 62878….",
      },
      {
        name: "email",
        label: "Email",
        type: "string",
        kind: "email",
        maxLength: 100,
        default: "service.junktrip@gmail.com",
        help: "Kosongkan untuk menyembunyikan.",
      },
      {
        name: "address",
        label: "Alamat Kantor",
        type: "text",
        rows: 3,
        maxLength: 250,
        default:
          "Jl. Dakota, Rembiga, Kec. Selaparang, Kota Mataram, Nusa Tenggara Bar. 83126",
        help: "Kosongkan untuk menyembunyikan.",
      },
      {
        name: "serviceHours",
        label: "Jam Operasional",
        type: "string",
        maxLength: 80,
        default: "Senin - Minggu: 24 Jam Nonstop",
        help: "Tampil di halaman Hubungi Kami.",
      },
      {
        name: "instagramUrl",
        label: "Link Instagram",
        type: "string",
        kind: "url",
        maxLength: 200,
        default: "https://www.instagram.com/farajullah/",
        placeholder: "https://www.instagram.com/akunanda/",
        help: "Tempel alamat lengkap yang diawali https. Kosongkan untuk menyembunyikan ikonnya.",
      },
      {
        name: "facebookUrl",
        label: "Link Facebook",
        type: "string",
        kind: "url",
        maxLength: 200,
        placeholder: "https://www.facebook.com/halamananda",
        help: "Tempel alamat lengkap yang diawali https. Kosongkan untuk menyembunyikan ikonnya.",
      },
    ],
  },
];

export function getResource(key: string): ResourceDef | undefined {
  return RESOURCES.find((r) => r.key === key);
}

export function getResourceByType(type: string): ResourceDef | undefined {
  return RESOURCES.find((r) => r.type === type);
}

// ------------------------------------------------------------------ helpers

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

/** Tanggal hari ini (YYYY-MM-DD) di zona WITA, sama di server maupun browser. */
export const todayWita = (): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const toLines = (v: unknown): string =>
  Array.isArray(v) ? v.join("\n") : typeof v === "string" ? v : "";

export const linesToArray = (v: unknown): string[] =>
  (Array.isArray(v) ? v.map(String) : String(v ?? "").split("\n"))
    .map((s) => s.trim())
    .filter(Boolean);

export type PriceTableState = {
  subNote: string;
  categories: string[];
  rows: Array<{ _key: string; paxRange: string; prices: string[] }>;
};

export type ItineraryState = Array<{
  _key: string;
  day: string;
  title: string;
  activities: string; // satu kegiatan per baris
}>;

/** Dokumen Sanity -> nilai state form. */
export function initialValues(
  def: ResourceDef,
  doc?: AnyDoc | null,
  autoNumbers: Record<string, number> = {},
): FormValues {
  const v: FormValues = {};
  for (const f of def.fields) {
    const raw = doc?.[f.name];
    switch (f.type) {
      case "slug":
        v[f.name] = raw?.current ?? "";
        break;
      case "lines":
        v[f.name] = toLines(raw);
        break;
      case "image":
        v[f.name] = raw ?? null;
        break;
      case "gallery":
        v[f.name] = Array.isArray(raw) ? raw : [];
        break;
      case "priceTable": {
        const categories: string[] = Array.isArray(raw?.categories)
          ? raw.categories
          : [];
        const state: PriceTableState = {
          subNote: raw?.subNote ?? "",
          categories,
          // samakan panjang harga dengan jumlah kolom (data lama dari Studio bisa tidak sinkron)
          rows: Array.isArray(raw?.rows)
            ? raw.rows.map((r: AnyDoc) => {
                const prices: string[] = (
                  Array.isArray(r.prices) ? r.prices : []
                ).map((p: unknown) => (p == null ? "" : String(p)));
                return {
                  _key: r._key ?? uid(),
                  paxRange: r.paxRange ?? "",
                  prices: categories.map((_, i) => prices[i] ?? ""),
                };
              })
            : [],
        };
        v[f.name] = state;
        break;
      }
      case "itinerary": {
        const state: ItineraryState = Array.isArray(raw)
          ? raw.map((d: AnyDoc) => ({
              _key: d._key ?? uid(),
              day: d.day ?? "",
              title: d.title ?? "",
              activities: toLines(d.activities),
            }))
          : [];
        v[f.name] = state;
        break;
      }
      case "date":
        v[f.name] = doc
          ? (raw ?? "")
          : f.default === "today"
            ? todayWita()
            : (f.default ?? "");
        break;
      case "number":
        if (doc) v[f.name] = raw ?? "";
        else v[f.name] = autoNumbers[f.name] ?? f.default ?? "";
        break;
      default:
        v[f.name] = doc ? (raw ?? "") : (f.default ?? "");
    }
  }
  return v;
}

/** State form -> payload JSON yang dikirim ke API. */
export function toPayload(def: ResourceDef, values: FormValues): FormValues {
  const out: FormValues = {};
  for (const f of def.fields) {
    const v = values[f.name];
    switch (f.type) {
      case "lines":
        out[f.name] = linesToArray(v);
        break;
      case "number":
        out[f.name] = v === "" || v == null ? null : Number(v);
        break;
      case "priceTable": {
        const s = v as PriceTableState;
        out[f.name] = {
          subNote: s.subNote,
          categories: s.categories,
          rows: s.rows.map((r) => ({
            _key: r._key,
            paxRange: r.paxRange,
            prices: r.prices.map((p) => (p === "" ? null : Number(p))),
          })),
        };
        break;
      }
      case "itinerary":
        out[f.name] = (v as ItineraryState).map((d) => ({
          _key: d._key,
          day: d.day,
          title: d.title,
          activities: linesToArray(d.activities),
        }));
        break;
      default:
        out[f.name] = v;
    }
  }
  return out;
}
