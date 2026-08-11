import { defineType, defineField } from "sanity";

export const advantage = defineType({
  name: "advantage",
  title: "Keunggulan Layanan",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Keunggulan",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Deskripsi Singkat",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "iconName",
      title: "Nama Icon Lucide (misal: ShieldCheck, Tag, Clock)",
      type: "string",
    }),
    defineField({
      name: "order",
      title: "Urutan Tampil",
      type: "number",
      initialValue: 1,
    }),
  ],
});