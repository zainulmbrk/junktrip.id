import { notFound, redirect } from "next/navigation";
import { getResource, type AnyDoc } from "@/lib/admin/config";
import { getWriteClient } from "@/lib/admin/sanity-write";
import { isValidDocId } from "@/lib/admin/api";
import ResourceForm from "@/components/admin/ResourceForm";

export const dynamic = "force-dynamic";

export default async function ResourceEditPage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>;
}) {
  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def) notFound();
  if (def.singleton) redirect(`/dashboard/${def.key}`);

  const client = getWriteClient();

  // ---- dokumen baru: /dashboard/<resource>/baru
  if (id === "baru") {
    // nomor urut otomatis = nilai terbesar yang ada + 1
    const autoNumbers: Record<string, number> = {};
    for (const f of def.fields.filter((f) => f.autoNumber)) {
      const max = await client.fetch<number | null>(
        `math::max(*[_type == $type && defined(${f.name})].${f.name})`,
        { type: def.type },
        { cache: "no-store" },
      );
      autoNumbers[f.name] = (max ?? 0) + 1;
    }
    return (
      <ResourceForm
        resourceKey={def.key}
        doc={null}
        autoNumbers={autoNumbers}
      />
    );
  }

  // ---- edit dokumen yang ada
  if (!isValidDocId(id)) notFound();
  const doc = await client.fetch<AnyDoc | null>(
    `*[_id == $id && _type == $type][0]`,
    { id, type: def.type },
    { cache: "no-store" },
  );
  if (!doc) notFound();

  return <ResourceForm resourceKey={def.key} doc={doc} />;
}
