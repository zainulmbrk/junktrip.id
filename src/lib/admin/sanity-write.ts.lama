/**
 * Client Sanity dengan hak TULIS. Khusus server — token tidak boleh sampai ke browser.
 * Hanya import file ini dari route handler / server component.
 */
import { createClient, type SanityClient } from "next-sanity";

let client: SanityClient | null = null;

export function getWriteClient(): SanityClient {
  if (client) return client;

  const token =
    process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN;
  if (!token) {
    throw new Error(
      "SANITY_API_TOKEN (atau SANITY_API_WRITE_TOKEN) belum diset di environment variable.",
    );
  }

  client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    apiVersion: "2025-02-19",
    token,
    useCdn: false,
    perspective: "published", // jangan ikutkan draft Studio
  });
  return client;
}

/** Filter GROQ standar: hanya dokumen yang sudah terbit. */
export const PUBLISHED = `!(_id in path("drafts.**"))`;
