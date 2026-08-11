import { defineType, defineField } from "sanity";

export const carSchema = defineType({
  name: "car",
  title: "Sewa Mobil",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Nama Mobil", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "brand", title: "Brand / Merek", type: "string" }),
    defineField({ name: "pricePerDay", title: "Harga per Hari (Rp)", type: "number", validation: (Rule) => Rule.required() }),
    defineField({
      name: "transmission",
      title: "Transmisi",
      type: "string",
      options: { list: [{ title: "Automatic", value: "Automatic" }, { title: "Manual", value: "Manual" }] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "seats", title: "Jumlah Kursi", type: "number" }),
    defineField({ name: "features", title: "Fitur / Fasilitas", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "image", title: "Foto Mobil", type: "image", options: { hotspot: true }, validation: (Rule) => Rule.required() }),
  ],
});