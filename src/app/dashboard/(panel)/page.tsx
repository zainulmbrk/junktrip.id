import Link from "next/link";
import { ArrowRight, Pencil } from "lucide-react";
import { RESOURCES, getResourceByType } from "@/lib/admin/config";
import { RESOURCE_ICONS } from "@/components/admin/icons";
import { getWriteClient, PUBLISHED } from "@/lib/admin/sanity-write";
import { cardCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

type Recent = {
  _id: string;
  _type: string;
  _updatedAt: string;
  label?: string;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Makassar",
  });

export default async function DashboardHome() {
  let counts: Record<string, number> = {};
  let recent: Recent[] = [];
  let loadError = "";

  try {
    const client = getWriteClient();
    const countQuery = `{${RESOURCES.map(
      (r) => `"${r.key}": count(*[_type == "${r.type}" && ${PUBLISHED}])`,
    ).join(", ")}}`;

    [counts, recent] = await Promise.all([
      client.fetch<Record<string, number>>(
        countQuery,
        {},
        { cache: "no-store" },
      ),
      client.fetch<Recent[]>(
        `*[_type in $types && ${PUBLISHED}] | order(_updatedAt desc)[0...8] {
          _id, _type, _updatedAt,
          "label": coalesce(title, question, name, titleBefore)
        }`,
        { types: RESOURCES.map((r) => r.type) },
        { cache: "no-store" },
      ),
    ]);
  } catch (e) {
    console.error("Gagal memuat ringkasan dashboard:", e);
    loadError =
      "Tidak bisa terhubung ke Sanity. Periksa SANITY_API_WRITE_TOKEN dan NEXT_PUBLIC_SANITY_PROJECT_ID.";
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
          Ringkasan
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kelola semua konten website junktrip.id dari sini. Perubahan langsung
          tampil di website.
        </p>
      </div>

      {loadError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
        >
          {loadError}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {RESOURCES.map((r) => {
          const Icon = RESOURCE_ICONS[r.key];
          return (
            <Link
              key={r.key}
              href={`/dashboard/${r.key}`}
              className={`${cardCls} p-5 hover:shadow-md hover:border-secondary/40 transition group`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-accent transition-colors">
                  {Icon && <Icon className="w-5 h-5" />}
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition" />
              </div>
              <p className="text-3xl font-extrabold text-primary">
                {r.singleton ? "Atur" : (counts[r.key] ?? "–")}
              </p>
              <p className="text-xs font-bold text-muted-foreground mt-0.5">
                {r.label}
              </p>
            </Link>
          );
        })}
      </div>

      {recent.length > 0 && (
        <div className={`${cardCls} p-5 sm:p-6`}>
          <h2 className="text-sm font-bold uppercase tracking-wider text-primary mb-4">
            Terakhir diubah
          </h2>
          <ul className="divide-y divide-muted">
            {recent.map((item) => {
              const def = getResourceByType(item._type);
              if (!def) return null;
              return (
                <li key={item._id}>
                  <Link
                    href={`/dashboard/${def.key}/${item._id}`}
                    className="flex items-center gap-3 py-3 hover:text-secondary transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-primary">
                      {item.label || "(tanpa judul)"}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {def.label}
                    </span>
                    <span className="text-xs text-muted-foreground/70 shrink-0 hidden sm:block w-28 text-right">
                      {fmt(item._updatedAt)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
