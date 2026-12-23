"use client";

/**
 * Upload gambar dari browser: kecilkan dulu (foto HP bisa 5-10 MB, sedangkan
 * Vercel membatasi body request 4,5 MB), lalu kirim ke /api/admin/upload.
 */

const LIMIT = 3.8 * 1024 * 1024;
const SKIP_COMPRESS_BELOW = 1.5 * 1024 * 1024;

async function resize(file: File, maxSide: number, quality: number): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Browser tidak mendukung pengolahan gambar.");
  ctx.fillStyle = "#ffffff"; // PNG transparan -> latar putih saat jadi JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
  if (!blob) throw new Error("Gagal memproses gambar.");

  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg" });
}

async function prepare(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File harus berupa gambar.");
  }
  const small = file.size <= SKIP_COMPRESS_BELOW;
  const safeType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (small && safeType) return file;

  for (const [side, q] of [
    [2000, 0.85],
    [1600, 0.75],
    [1200, 0.7],
  ] as const) {
    const out = await resize(file, side, q);
    if (out.size <= LIMIT) return out;
  }
  throw new Error("Gambar terlalu besar, gunakan foto lain yang lebih kecil.");
}

export type SanityImageValue = {
  _type: "image";
  asset: { _type: "reference"; _ref: string };
  [key: string]: unknown;
};

export async function uploadImage(file: File): Promise<SanityImageValue> {
  const ready = await prepare(file);
  const body = new FormData();
  body.append("file", ready);

  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.image) {
    throw new Error(data.error || "Upload gagal.");
  }
  return data.image as SanityImageValue;
}

/**
 * Referensi aset Sanity -> alamat gambar di CDN.
 * "image-abc123-1200x800-jpg" -> https://cdn.sanity.io/images/<project>/<dataset>/abc123-1200x800.jpg
 */
export function sanityRefToUrl(ref: string): string {
  const m = /^image-([A-Za-z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(ref);
  if (!m) return "";
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  return `https://cdn.sanity.io/images/${project}/${dataset}/${m[1]}-${m[2]}.${m[3]}`;
}
