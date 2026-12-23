import { requireAdmin, json, isValidDocId } from "@/lib/admin/api";
import { getResource } from "@/lib/admin/config";
import { sanitize } from "@/lib/admin/sanitize";
import { getWriteClient, PUBLISHED } from "@/lib/admin/sanity-write";
import { revalidateFor } from "@/lib/admin/revalidate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ resource: string; id: string }> };

/** Ubah dokumen. */
export async function PUT(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def || !isValidDocId(id)) {
    return json({ error: "Data tidak ditemukan." }, 404);
  }
  if (def.singleton && id !== def.singleton.id) {
    return json({ error: "Data tidak ditemukan." }, 404);
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body.values !== "object" || body.values === null) {
    return json({ error: "Body request tidak valid." }, 400);
  }

  const { set, unset, errors } = sanitize(def, body.values);
  if (Object.keys(errors).length > 0) {
    return json({ error: "Periksa kembali isian form.", fieldErrors: errors }, 400);
  }

  try {
    const client = getWriteClient();

    if (def.singleton) {
      // pertama kali disimpan: buat dokumennya dulu
      await client.createIfNotExists({ _id: id, _type: def.type });
    } else {
      const exists = await client.fetch<number>(
        `count(*[_id == $id && _type == $type])`,
        { id, type: def.type },
      );
      if (!exists) return json({ error: "Data tidak ditemukan." }, 404);
    }

    const slug = (set.slug as { current?: string } | undefined)?.current;
    if (slug) {
      const taken = await client.fetch<number>(
        `count(*[_type == $type && slug.current == $slug && _id != $id && ${PUBLISHED}])`,
        { type: def.type, slug, id },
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

    let patch = client.patch(id).set(set);
    if (unset.length > 0) patch = patch.unset(unset);
    await patch.commit();
    revalidateFor(def);

    return json({ ok: true, id });
  } catch (e) {
    console.error(`Gagal mengubah ${def.type}/${id}:`, e);
    return json({ error: "Gagal menyimpan ke Sanity. Coba lagi." }, 502);
  }
}

/** Hapus dokumen (termasuk draft Studio dengan id yang sama, kalau ada). */
export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def || !isValidDocId(id)) {
    return json({ error: "Data tidak ditemukan." }, 404);
  }
  if (def.singleton) {
    return json({ error: "Data ini tidak bisa dihapus, hanya bisa diubah." }, 400);
  }

  try {
    const client = getWriteClient();

    const exists = await client.fetch<number>(
      `count(*[_id == $id && _type == $type])`,
      { id, type: def.type },
    );
    if (!exists) return json({ error: "Data tidak ditemukan." }, 404);

    await client.transaction().delete(id).delete(`drafts.${id}`).commit();
    revalidateFor(def);
    return json({ ok: true });
  } catch (e) {
    console.error(`Gagal menghapus ${def.type}/${id}:`, e);
    return json(
      {
        error:
          "Gagal menghapus. Data mungkin masih dipakai dokumen lain di Sanity.",
      },
      502,
    );
  }
}
