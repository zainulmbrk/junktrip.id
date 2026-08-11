import { defineType, defineField } from "sanity";

export const service = defineType({
  name: "service",
  title: "Layanan Utama",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Layanan",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "badge",
      title: "Badge (misal: Populer, Lengkap, Praktis)",
      type: "string",
    }),
    defineField({
      name: "description",
      title: "Deskripsi Singkat",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "linkUrl",
      title: "Link Tujuan (misal: /tours, /cars, /motorbikes)",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "iconName",
      title: "Nama Icon Lucide (misal: Compass, Car, Bike)",
      type: "string",
      description: "Gunakan nama icon dari Lucide React: Compass | Car | Bike",
    }),
    defineField({
      name: "order",
      title: "Urutan Tampil",
      type: "number",
      initialValue: 1,
    }),
  ],
});