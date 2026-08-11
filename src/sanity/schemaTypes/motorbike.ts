import { defineType, defineField } from "sanity";

export const motorbikeSchema = defineType({
  name: "motorbike",
  title: "Sewa Motor",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Nama Motor", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "brand", title: "Brand / Merek", type: "string" }),
    defineField({ name: "pricePerDay", title: "Harga per Hari (Rp)", type: "number", validation: (Rule) => Rule.required() }),
    defineField({
      name: "transmission",
      title: "Transmisi",
      type: "string",
      options: { list: [{ title: "Automatic", value: "Automatic" }, { title: "Manual / Kopling", value: "Manual" }] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "features", title: "Fasilitas (Helm, Jas Hujan, dll)", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "image", title: "Foto Motor", type: "image", options: { hotspot: true }, validation: (Rule) => Rule.required() }),
  ],
});