import { revalidatePath } from "next/cache";
import type { ResourceDef } from "./config";

/**
 * Segarkan halaman website yang di-cache setelah data berubah di dashboard,
 * supaya artikel baru langsung tampil tanpa menunggu cache habis.
 * Kegagalan di sini tidak boleh membatalkan penyimpanan, jadi hanya dicatat.
 */
export function revalidateFor(def: ResourceDef) {
  for (const r of def.revalidate ?? []) {
    try {
      if (r.type) revalidatePath(r.path, r.type);
      else revalidatePath(r.path);
    } catch (e) {
      console.error(`Gagal revalidate ${r.path}:`, e);
    }
  }
}
