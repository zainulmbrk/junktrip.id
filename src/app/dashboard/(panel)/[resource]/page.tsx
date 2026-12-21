import { notFound } from "next/navigation";
import { getResource, type AnyDoc } from "@/lib/admin/config";
import { getWriteClient, PUBLISHED } from "@/lib/admin/sanity-write";
import ResourceList from "@/components/admin/ResourceList";

export const dynamic = "force-dynamic";

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  const def = getResource(resource);
  if (!def) notFound();

  const docs = await getWriteClient().fetch<AnyDoc[]>(
    `*[_type == $type && ${PUBLISHED}] | order(${def.orderBy})`,
    { type: def.type },
    { cache: "no-store" },
  );

  return <ResourceList resourceKey={def.key} docs={docs} />;
}
