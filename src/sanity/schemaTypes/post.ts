import { defineType, defineField } from "sanity";
import { BLOG_CATEGORIES } from "../../lib/blog/categories";

/**
 * Artikel blog. Isi artikel (body) disimpan sebagai HTML yang ditulis lewat editor
 * di dashboard /dashboard/blog. Di Sanity Studio field "body" tampil sebagai teks
 * biasa, jadi sebaiknya artikel ditulis/diubah lewat dashboard.
 */
export const post = defineType({
  name: "post",
  title: "Blog (Artikel)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Kategori",
      type: "string",
      options: {
        list: BLOG_CATEGORIES.map((c) => ({ title: c.label, value: c.value })),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Terbit", value: "published" },
          { title: "Draf (belum tampil)", value: "draft" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
    }),
    defineField({ name: "publishedAt", title: "Tanggal Terbit", type: "date" }),
    defineField({ name: "author", title: "Penulis", type: "string" }),
    defineField({
      name: "coverImage",
      title: "Gambar Sampul",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({ name: "coverAlt", title: "Teks Alternatif Gambar", type: "string" }),
    defineField({
      name: "excerpt",
      title: "Ringkasan",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "body",
      title: "Isi Artikel (HTML)",
      type: "text",
      rows: 12,
      description: "Ditulis lewat dashboard /dashboard/blog.",
    }),
    defineField({ name: "seoTitle", title: "Judul SEO (opsional)", type: "string" }),
    defineField({
      name: "seoDescription",
      title: "Deskripsi SEO (opsional)",
      type: "text",
      rows: 2,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "status", media: "coverImage" },
  },
});
