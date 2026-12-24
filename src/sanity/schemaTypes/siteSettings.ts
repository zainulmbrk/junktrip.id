import { defineType, defineField } from "sanity";

/**
 * Pengaturan situs (dokumen tunggal, id: siteSettings).
 * Diatur lewat Dashboard → Pengaturan Situs. Skema ini hanya supaya Sanity Studio
 * mengenali tipe datanya.
 */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Pengaturan Situs",
  type: "document",
  fields: [
    defineField({ name: "whatsappNumber", title: "Nomor WhatsApp Admin", type: "string" }),
    defineField({ name: "email", title: "Email", type: "string" }),
    defineField({ name: "address", title: "Alamat Kantor", type: "text", rows: 3 }),
    defineField({ name: "serviceHours", title: "Jam Operasional", type: "string" }),
    defineField({ name: "instagramUrl", title: "Link Instagram", type: "url" }),
    defineField({ name: "facebookUrl", title: "Link Facebook", type: "url" }),
  ],
});
