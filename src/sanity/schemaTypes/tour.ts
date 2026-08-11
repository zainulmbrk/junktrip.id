import { defineType, defineField } from "sanity";

export const tourSchema = defineType({
  name: "tour",
  title: "Paket Wisata",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Nama Paket Wisata", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "slug", title: "Slug (URL)", type: "slug", options: { source: "title", maxLength: 96 }, validation: (Rule) => Rule.required() }),
    defineField({ name: "badge", title: "Badge (misal: Terpopuler / Open Trip)", type: "string" }),
    defineField({ name: "location", title: "Lokasi Destinasi", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "duration", title: "Durasi (misal: 3 Hari 2 Malam)", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "price", title: "Harga Mulai Dari (Rp)", type: "number", validation: (Rule) => Rule.required() }),
    defineField({ name: "rating", title: "Rating (1 - 5)", type: "number", initialValue: 5 }),
    defineField({ name: "image", title: "Foto Sampul Utama", type: "image", options: { hotspot: true }, validation: (Rule) => Rule.required() }),
    
    // --- FIELD TABEL DAFTAR HARGA PAKET ---
    defineField({
      name: "priceTable",
      title: "Daftar Harga Paket (Berdasarkan Pax / Hotel)",
      type: "object",
      fields: [
        defineField({
          name: "subNote",
          title: "Catatan Sub-header (misal: Harga berikut berlaku untuk...)",
          type: "string",
          initialValue: "Harga berikut berlaku untuk paket private tour.",
        }),
        defineField({
          name: "categories",
          title: "Kolom Pilihan / Hotel (misal: Tanpa Hotel, Hotel Bintang 2, Hotel Bintang 3)",
          type: "array",
          of: [{ type: "string" }],
          description: "Daftar nama kolom/kategori yang akan menjadi header tabel.",
        }),
        defineField({
          name: "rows",
          title: "Baris Harga per Jumlah Peserta",
          type: "array",
          of: [
            {
              type: "object",
              name: "priceRow",
              title: "Baris Pax",
              fields: [
                defineField({
                  name: "paxRange",
                  title: "Jumlah Peserta (misal: 2-3 pax, 4-5 pax)",
                  type: "string",
                  validation: (Rule) => Rule.required(),
                }),
                defineField({
                  name: "prices",
                  title: "Daftar Harga (Rp)",
                  type: "array",
                  of: [{ type: "number" }],
                  description: "Urutan harga disesuaikan dengan urutan kolom kategori di atas.",
                }),
              ],
            },
          ],
        }),
      ],
    }),

    // --- FIELD GALERI FOTO ---
    defineField({
      name: "gallery",
      title: "Galeri Foto Destinasi",
      type: "array",
      of: [
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "caption",
              title: "Keterangan Foto (Caption)",
              type: "string",
            }),
          ],
        },
      ],
    }),

    // --- FIELD DETAIL LAINNYA ---
    defineField({ name: "description", title: "Tentang Paket Wisata Ini (Deskripsi)", type: "text", rows: 4 }),
    defineField({ name: "highlights", title: "Daya Tarik Utama", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "includes", title: "Sudah Termasuk (Inclusions)", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "excludes", title: "Belum Termasuk (Exclusions)", type: "array", of: [{ type: "string" }] }),
    defineField({
      name: "itinerary",
      title: "Rencana Perjalanan (Itinerary)",
      type: "array",
      of: [
        {
          type: "object",
          name: "dayPlan",
          title: "Rencana Hari",
          fields: [
            defineField({ name: "day", title: "Hari Ke (misal: HARI 1)", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "title", title: "Judul Kegiatan Hari Ini", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "activities", title: "Detail Kegiatan (Poin-poin)", type: "array", of: [{ type: "string" }] }),
          ],
        },
      ],
    }),
  ],
});