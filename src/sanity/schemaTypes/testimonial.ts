import { defineType, defineField } from 'sanity';

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimoni Pelanggan',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Nama Pelanggan',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Kota / Profesi (misal: Jakarta, Tourist)',
      type: 'string',
    }),
    defineField({
      name: 'review',
      title: 'Isi Ulasan / Testimoni',
      type: 'text',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'rating',
      title: 'Rating (1-5)',
      type: 'number',
      initialValue: 5,
      validation: (Rule) => Rule.min(1).max(5),
    }),
    defineField({
      name: 'avatar',
      title: 'Foto Pelanggan',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
});