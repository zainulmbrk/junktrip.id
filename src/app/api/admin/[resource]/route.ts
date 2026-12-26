import { requireAdmin, json } from "@/lib/admin/api";
import { getResource } from "@/lib/admin/config";
import { sanitize } from "@/lib/admin/sanitize";
import { getWriteClient, PUBLISHED } from "@/lib/admin/sanity-write";
import { revalidateFor } from "@/lib/admin/revalidate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ resource: string }> };

/** Tambah dokumen baru. */
export async function POST(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { resource } = await params;
  const def = getResource(resource);
  if (!def) return json({ error: "Resource tidak ditemukan." }, 404);
  if (def.singleton) {
    return json({ error: "Data ini hanya satu, tidak bisa ditambah." }, 400);
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body.values !== "object" || body.values === null) {
    return json({ error: "Body request tidak valid." }, 400);
  }

  const { set, errors } = sanitize(def, body.values);
  if (Object.keys(errors).length > 0) {
    return json({ error: "Periksa kembali isian form.", fieldErrors: errors }, 400);
  }

  try {
    const client = getWriteClient();

    const slug = (set.slug as { current?: string } | undefined)?.current;
    if (slug) {
      const taken = await client.fetch<number>(
        `count(*[_type == $type && slug.current == $slug && ${PUBLISHED}])`,
        { type: def.type, slug },
      );
      if (taken > 0) {
        return json(
          {
            error: "Periksa kembali isian form.",
            fieldErrors: { slug: "Slug sudah dipakai, gunakan yang lain." },
          },
          409,
        );
      }
    }

    const doc = await client.create({
      ...(def.privateIdPrefix
        ? { _id: `${def.privateIdPrefix}.${crypto.randomUUID()}` }
        : {}),
      _type: def.type,
      ...set,
    });
    revalidateFor(def);
    return json({ ok: true, id: doc._id }, 201);
  } catch (e) {
    console.error(`Gagal membuat ${def.type}:`, e);
    return json({ error: "Gagal menyimpan ke Sanity. Coba lagi." }, 502);
  }
}
