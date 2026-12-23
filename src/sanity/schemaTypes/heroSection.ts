import { defineType, defineField } from "sanity";

/**
 * Hero beranda (dokumen tunggal, id: heroSection).
 * Diatur lewat Dashboard → Hero Beranda. Skema ini hanya supaya Sanity Studio
 * mengenali tipe datanya.
 */
export const heroSection = defineType({
  name: "heroSection",
  title: "Hero Beranda",
  type: "document",
  fields: [
    defineField({ name: "badge", title: "Label Kecil", type: "string" }),
    defineField({ name: "titleBefore", title: "Judul Utama", type: "string" }),
    defineField({ name: "titleHighlight", title: "Kata yang Disorot", type: "string" }),
    defineField({ name: "description", title: "Deskripsi", type: "text", rows: 3 }),
    defineField({
      name: "backgroundImage",
      title: "Gambar Latar",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({ name: "backgroundAlt", title: "Deskripsi Gambar Latar", type: "string" }),
    defineField({ name: "stat1Value", title: "Angka 1", type: "string" }),
    defineField({ name: "stat1Label", title: "Keterangan 1", type: "string" }),
    defineField({ name: "stat2Value", title: "Angka 2", type: "string" }),
    defineField({ name: "stat2Label", title: "Keterangan 2", type: "string" }),
    defineField({ name: "stat3Value", title: "Angka 3", type: "string" }),
    defineField({ name: "stat3Label", title: "Keterangan 3", type: "string" }),
  ],
});
