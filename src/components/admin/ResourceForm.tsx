"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Save,
} from "lucide-react";
import {
  getResource,
  initialValues,
  slugify,
  toPayload,
  type AnyDoc,
  type FormValues,
} from "@/lib/admin/config";
import { FieldRenderer } from "./fields";
import { btnGhost, btnPrimary, cardCls } from "./ui";

type Props = {
  resourceKey: string;
  /** null = dokumen baru */
  doc: AnyDoc | null;
  /** nilai awal urutan otomatis untuk dokumen baru, mis. { order: 5 } */
  autoNumbers?: Record<string, number>;
};

export default function ResourceForm({ resourceKey, doc, autoNumbers }: Props) {
  const def = getResource(resourceKey)!;
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);

  const singleton = def.singleton;
  const isNew = !doc && !singleton;
  const [values, setValues] = useState<FormValues>(() =>
    initialValues(def, doc, autoNumbers),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const slugTouched = useRef(false);

  const hasSlug = def.fields.some((f) => f.type === "slug");
  const slugPrefix = def.publicPath ? `${def.publicPath}/` : "/";
  const listHref = singleton ? "/dashboard" : `/dashboard/${def.key}`;

  function setValue(name: string, v: unknown) {
    setValues((prev) => {
      const next = { ...prev, [name]: v };
      // slug otomatis dari judul selama belum diubah manual (khusus data baru)
      if (isNew && hasSlug && name === "title" && !slugTouched.current) {
        next.slug = slugify(String(v ?? ""));
      }
      return next;
    });
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const { [name]: _removed, ...rest } = prev;
      return rest;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage("");
    setSaved(false);
    setErrors({});

    try {
      const res = await fetch(
        singleton
          ? `/api/admin/${def.key}/${singleton.id}`
          : isNew
            ? `/api/admin/${def.key}`
            : `/api/admin/${def.key}/${doc!._id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ values: toPayload(def, values) }),
        },
      );
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.replace("/dashboard/login");
        return;
      }
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        setMessage(data.error || "Gagal menyimpan.");
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      if (singleton) {
        // tetap di halaman ini, cukup beri tanda berhasil
        setSaved(true);
        router.refresh();
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      router.push(listHref);
      router.refresh();
    } catch {
      setMessage("Koneksi bermasalah. Periksa internet lalu coba lagi.");
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-6 pb-28">
      <div ref={topRef} className="scroll-mt-24">
        <Link
          href={listHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {singleton ? "Kembali ke Ringkasan" : `Kembali ke ${def.label}`}
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mt-2">
          {singleton
            ? def.label
            : isNew
              ? `Tambah ${def.singular}`
              : `Edit ${def.singular}`}
        </h1>
        {singleton && (
          <p className="text-sm text-muted-foreground mt-1">
            {def.description}
          </p>
        )}
      </div>

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2.5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Tersimpan. Perubahan sudah tampil di website.</span>
          {def.publicPath && (
            <Link
              href={def.publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 font-bold underline underline-offset-2 shrink-0"
            >
              Lihat <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      {message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-px" />
          <div>
            {message}
            {Object.keys(errors).length > 0 && (
              <ul className="list-disc pl-5 mt-1 text-xs font-normal">
                {Object.entries(errors).map(([name, err]) => (
                  <li key={name}>
                    {def.fields.find((f) => f.name === name)?.label ?? name}:{" "}
                    {err}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className={`${cardCls} p-6 sm:p-8`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
          {def.fields.map((field) => (
            <div key={field.name} className={field.half ? "" : "sm:col-span-2"}>
              <FieldRenderer
                field={field}
                value={values[field.name]}
                error={errors[field.name]}
                slugPrefix={slugPrefix}
                onChange={(v) => {
                  if (field.type === "slug") slugTouched.current = true;
                  setValue(field.name, v);
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Bar aksi menempel di bawah layar */}
      <div className="fixed bottom-0 inset-x-0 lg:left-64 z-30 bg-background/95 backdrop-blur border-t border-muted">
        <div className="max-w-3xl px-4 sm:px-8 py-3 flex items-center gap-3">
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Menyimpan…" : "Simpan"}
          </button>
          {!singleton && (
            <Link href={listHref} className={btnGhost}>
              Batal
            </Link>
          )}
          <span className="text-xs text-muted-foreground hidden sm:block ml-auto">
            Perubahan langsung tampil di website.
          </span>
        </div>
      </div>
    </form>
  );
}
