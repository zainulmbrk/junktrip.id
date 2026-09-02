import { defineType, defineField } from "sanity";

export const terms = defineType({
  name: "terms",
  title: "Syarat & Ketentuan",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Seksi (misal: Persyaratan Identitas)",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "iconName",
      title: "Nama Icon Lucide (misal: ShieldCheck, FileText, AlertCircle)",
      type: "string",
      description: "Gunakan nama icon dari Lucide React: ShieldCheck | FileText | AlertCircle",
    }),
    defineField({
      name: "items",
      title: "Daftar Poin Ketentuan",
      type: "array",
      of: [{ type: "string" }],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "order",
      title: "Urutan Tampil",
      type: "number",
      initialValue: 1,
    }),
  ],
});