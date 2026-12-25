"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { urlFor } from "@/sanity/lib/client";
import { getResource, type AnyDoc } from "@/lib/admin/config";
import { btnAccent, btnSmall, cardCls, inputCls } from "./ui";

const fmtDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Makassar",
      })
    : "";

export default function ResourceList({
  resourceKey,
  docs,
}: {
  resourceKey: string;
  docs: AnyDoc[];
}) {
  const def = getResource(resourceKey)!;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // field gambar pertama (kalau ada) dipakai sebagai thumbnail
  const imageField = def.fields.find((f) => f.type === "image")?.name;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter((d) =>
      `${def.titleOf(d)} ${def.subtitleOf?.(d) ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [docs, query, def]);

  async function remove(doc: AnyDoc) {
    const name = def.titleOf(doc);
    if (
      !window.confirm(`Hapus "${name}"?\n\nTindakan ini tidak bisa dibatalkan.`)
    ) {
      return;
    }
    setDeletingId(doc._id);
    setError("");
    try {
      const res = await fetch(`/api/admin/${def.key}/${doc._id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/dashboard/login");
        return;
      }
      if (!res.ok) throw new Error(data.error || "Gagal menghapus.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
            {def.label}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {def.description}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          {def.publicPath && (
            <Link
              href={def.publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className={btnSmall}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Lihat di web
            </Link>
          )}
          <Link href={`/dashboard/${def.key}/baru`} className={btnAccent}>
            <Plus className="w-4 h-4" />
            Tambah {def.singular}
          </Link>
        </div>
      </div>

      {docs.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Cari ${def.label.toLowerCase()}…`}
            className={`${inputCls} pl-11`}
          />
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
        >
          {error}
        </div>
      )}

      {docs.length === 0 ? (
        <div className={`${cardCls} p-12 text-center space-y-3`}>
          <p className="text-lg font-bold text-primary">
            Belum ada data {def.label.toLowerCase()}
          </p>
          <p className="text-sm text-muted-foreground">
            Klik tombol &quot;Tambah {def.singular}&quot; untuk mulai.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div
          className={`${cardCls} p-10 text-center text-sm text-muted-foreground`}
        >
          Tidak ada yang cocok dengan &quot;{query}&quot;.
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((doc) => {
            const img = imageField ? doc[imageField] : null;
            const busy = deletingId === doc._id;
            return (
              <li
                key={doc._id}
                className={`${cardCls} p-3 sm:p-4 flex items-center gap-4 ${
                  busy ? "opacity-50" : ""
                }`}
              >
                {imageField && (
                  <div className="w-20 h-16 sm:w-24 sm:h-[4.5rem] rounded-xl overflow-hidden bg-muted/40 shrink-0 flex items-center justify-center">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={urlFor(img)
                          .width(200)
                          .height(150)
                          .fit("crop")
                          .auto("format")
                          .url()}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageOff className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/dashboard/${def.key}/${doc._id}`}
                    className="block font-bold text-primary hover:text-secondary transition-colors truncate"
                  >
                    {def.titleOf(doc)}
                  </Link>
                  {def.subtitleOf && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {def.subtitleOf(doc)}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground/70 mt-1">
                    Diubah {fmtDate(doc._updatedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/dashboard/${def.key}/${doc._id}`}
                    className={btnSmall}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </Link>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(doc)}
                    aria-label={`Hapus ${def.titleOf(doc)}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer transition disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
