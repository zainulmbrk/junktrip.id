import { defineType, defineField } from "sanity";

export const howToOrder = defineType({
  name: "howToOrder",
  title: "Cara Pemesanan",
  type: "document",
  fields: [
    defineField({
      name: "stepNumber",
      title: "Nomor Langkah (misal: 1, 2, 3)",
      type: "number",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "title",
      title: "Judul Langkah (misal: Pilih Armada / Paket)",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Deskripsi Penjelasan",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "iconName",
      title: "Nama Icon Lucide (misal: Search, MessageSquare, CalendarCheck, Car)",
      type: "string",
      description: "Gunakan nama icon dari Lucide React: Search | MessageSquare | CalendarCheck | Car",
    }),
  ],
});