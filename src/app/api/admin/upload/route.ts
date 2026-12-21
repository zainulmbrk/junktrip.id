import { requireAdmin, json } from "@/lib/admin/api";
import { getWriteClient } from "@/lib/admin/sanity-write";

export const runtime = "nodejs";

// Batas body fungsi serverless Vercel = 4,5 MB, jadi file dibatasi 4 MB.
// Browser sudah mengecilkan foto sebelum upload (lihat upload-client.ts).
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: "Format upload tidak valid." }, 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return json({ error: "File tidak ditemukan." }, 400);
  }
  if (!ALLOWED.has(file.type)) {
    return json({ error: "Format gambar harus JPG, PNG, WebP, atau GIF." }, 400);
  }
  if (file.size > MAX_BYTES) {
    return json({ error: "Ukuran gambar maksimal 4 MB." }, 413);
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const asset = await getWriteClient().assets.upload("image", buffer, {
      filename: file.name || "upload",
      contentType: file.type,
    });
    return json({
      ok: true,
      image: {
        _type: "image",
        asset: { _type: "reference", _ref: asset._id },
      },
    });
  } catch (e) {
    console.error("Upload ke Sanity gagal:", e);
    return json({ error: "Upload ke Sanity gagal. Coba lagi." }, 502);
  }
}
