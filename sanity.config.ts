'use client'

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...tool]]/page.tsx` route
 */

import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {apiVersion, dataset, projectId} from './src/sanity/env'
import {schema} from './src/sanity/schemaTypes'

export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  title: 'JUNKTRIP',
  schema,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.documentTypeListItem('car').title('Sewa Mobil'),
            S.documentTypeListItem('motorbike').title('Sewa Motor'),
            S.documentTypeListItem('tour').title('Paket Wisata'),
            S.documentTypeListItem('faq').title('FAQ (Pertanyaan Umum)'),
            S.documentTypeListItem('testimonial').title('Testimoni Pelanggan'),
            S.documentTypeListItem('service').title('Layanan Utama'),
            S.documentTypeListItem('advantage').title('Keunggulan Layanan'),
            S.documentTypeListItem('terms').title('Syarat & Ketentuan'),
            S.documentTypeListItem('howToOrder').title('Cara Pemesanan'),
          ]),
    }),
    visionTool({defaultApiVersion: apiVersion}),
  ],
})