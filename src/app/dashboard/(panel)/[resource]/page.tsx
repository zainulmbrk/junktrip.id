import { notFound } from "next/navigation";
import { getResource, type AnyDoc } from "@/lib/admin/config";
import { getWriteClient, PUBLISHED } from "@/lib/admin/sanity-write";
import ResourceList from "@/components/admin/ResourceList";
import ResourceForm from "@/components/admin/ResourceForm";

export const dynamic = "force-dynamic";

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  const def = getResource(resource);
  if (!def) notFound();

  // Dokumen tunggal (mis. Hero): langsung tampilkan form edit
  if (def.singleton) {
    const doc = await getWriteClient().fetch<AnyDoc | null>(
      `*[_id == $id && _type == $type][0]`,
      { id: def.singleton.id, type: def.type },
      { cache: "no-store" },
    );
    return <ResourceForm resourceKey={def.key} doc={doc} />;
  }

  const docs = await getWriteClient().fetch<AnyDoc[]>(
    `*[_type == $type && ${PUBLISHED}] | order(${def.orderBy})`,
    { type: def.type },
    { cache: "no-store" },
  );

  return <ResourceList resourceKey={def.key} docs={docs} />;
}
