"use client";

import { useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { urlFor } from "@/sanity/lib/client";
import { uploadImage, type SanityImageValue } from "@/lib/admin/upload-client";
import {
  slugify,
  uid,
  type FieldDef,
  type ItineraryState,
  type PriceTableState,
} from "@/lib/admin/config";
import { btnSmall, inputCls, labelCls } from "./ui";

// Editor visual dimuat hanya saat dibutuhkan (form artikel), supaya form lain tetap ringan.
const RichTextEditor = dynamic(() => import("./RichTextEditor"), {
  ssr: false,
  loading: () => (
    <div className="h-80 rounded-xl border border-muted bg-muted/20 animate-pulse" />
  ),
});

// ------------------------------------------------------------------ pembungkus

function FieldShell({
  field,
  error,
  children,
}: {
  field: FieldDef;
  error?: string;
  children: ReactNode;
}) {
  const simple = ![
    "image",
    "gallery",
    "priceTable",
    "itinerary",
    "richtext",
  ].includes(field.type);
  const label = (
    <>
      {field.label}
      {field.required && <span className="text-rose-500"> *</span>}
    </>
  );
  return (
    <div>
      {simple ? (
        <label htmlFor={field.name} className={labelCls}>
          {label}
        </label>
      ) : (
        <div className={labelCls}>{label}</div>
      )}
      {children}
      {error ? (
        <p className="text-xs font-semibold text-rose-600 mt-1.5">{error}</p>
      ) : (
        field.help && (
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            {field.help}
          </p>
        )
      )}
    </div>
  );
}

const iconBtn =
  "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-muted bg-background hover:bg-muted/40 text-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition";
const dangerIconBtn =
  "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer transition";

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

// ------------------------------------------------------------------- sederhana

function StringInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
}) {
  const listId = field.suggestions ? `${field.name}-list` : undefined;
  return (
    <>
      <input
        id={field.name}
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        list={listId}
        className={inputCls}
      />
      <Counter field={field} value={value} />
      {field.suggestions && (
        <datalist id={listId}>
          {field.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </>
  );
}

function TextInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <>
      <textarea
        id={field.name}
        rows={field.rows ?? 4}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className={`${inputCls} resize-y leading-relaxed`}
      />
      <Counter field={field} value={value} />
    </>
  );
}

/** Penghitung karakter untuk field yang punya batas (maxLength). */
function Counter({ field, value }: { field: FieldDef; value: string }) {
  if (!field.maxLength) return null;
  const n = (value ?? "").trim().length;
  const over = n > field.maxLength;
  return (
    <p
      className={`text-[11px] mt-1 text-right font-semibold ${
        over ? "text-rose-600" : "text-muted-foreground"
      }`}
    >
      {n} / {field.maxLength}
    </p>
  );
}

function DateInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      id={field.name}
      type="date"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputCls} cursor-pointer`}
    />
  );
}

function NumberInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: number | string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      {field.prefix && (
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground pointer-events-none">
          {field.prefix}
        </span>
      )}
      <input
        id={field.name}
        type="number"
        inputMode="decimal"
        min={field.min}
        max={field.max}
        step={field.step ?? "any"}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className={`${inputCls} ${field.prefix ? "pl-11" : ""}`}
      />
    </div>
  );
}

function SelectInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      id={field.name}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputCls} cursor-pointer`}
    >
      <option value="">— Pilih —</option>
      {field.options?.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function LinesInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <textarea
      id={field.name}
      rows={5}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder ?? "Satu poin per baris"}
      className={`${inputCls} resize-y leading-relaxed`}
    />
  );
}

function SlugInput({
  field,
  value,
  onChange,
  prefix,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
  prefix: string;
}) {
  return (
    <div className="flex items-stretch rounded-xl border border-muted bg-background focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition overflow-hidden">
      <span className="px-3 flex items-center text-xs font-semibold text-muted-foreground bg-muted/40 border-r border-muted whitespace-nowrap">
        {prefix}
      </span>
      <input
        id={field.name}
        type="text"
        value={value ?? ""}
        onChange={(e) =>
          onChange(
            e.target.value
              .toLowerCase()
              .replace(/\s+/g, "-")
              .replace(/[^a-z0-9-]/g, ""),
          )
        }
        onBlur={(e) => onChange(slugify(e.target.value))}
        placeholder="labuan-bajo-3d2n"
        className="flex-1 min-w-0 px-3 py-3 text-sm text-primary bg-transparent focus:outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

// ---------------------------------------------------------------------- gambar

const imgUrl = (v: unknown, w: number, h: number) =>
  urlFor(v).width(w).height(h).fit("crop").auto("format").url();

function ImageInput({
  value,
  onChange,
}: {
  value: SanityImageValue | null;
  onChange: (v: SanityImageValue | null) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function handle(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload gagal.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative w-full max-w-md aspect-[16/10] rounded-2xl overflow-hidden border border-dashed border-muted bg-muted/20 flex items-center justify-center">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgUrl(value, 800, 500)}
            alt="Pratinjau"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xs text-muted-foreground">Belum ada foto</span>
        )}
        {busy && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className={btnSmall}
        >
          <ImagePlus className="w-4 h-4" />
          {value ? "Ganti foto" : "Upload foto"}
        </button>
        {value && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onChange(null)}
            className={btnSmall}
          >
            <Trash2 className="w-4 h-4" />
            Hapus
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handle(e.target.files)}
      />
      {err && <p className="text-xs font-semibold text-rose-600">{err}</p>}
    </div>
  );
}

type GalleryItem = SanityImageValue & { _key: string; caption?: string };

function GalleryInput({
  value,
  onChange,
}: {
  value: GalleryItem[];
  onChange: (v: GalleryItem[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const items = value ?? [];

  async function add(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setErr("");
    let next = [...items];
    try {
      for (const file of Array.from(files)) {
        const img = await uploadImage(file);
        next = [...next, { ...img, _key: uid() }];
        onChange(next);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload gagal.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const setCaption = (i: number, caption: string) =>
    onChange(items.map((it, x) => (x === i ? { ...it, caption } : it)));

  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((item, i) => (
            <div
              key={item._key}
              className="border border-muted rounded-2xl p-2 bg-muted/10 space-y-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgUrl(item, 400, 300)}
                alt={item.caption || `Foto ${i + 1}`}
                className="w-full aspect-[4/3] object-cover rounded-xl"
              />
              <input
                type="text"
                value={item.caption ?? ""}
                onChange={(e) => setCaption(i, e.target.value)}
                placeholder="Keterangan (opsional)"
                className="w-full px-2.5 py-2 rounded-lg text-xs border border-muted bg-background text-primary focus:outline-none focus:border-secondary"
              />
              <div className="flex gap-1.5 justify-between">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className={iconBtn}
                    disabled={i === 0}
                    onClick={() => onChange(move(items, i, i - 1))}
                    aria-label="Geser ke depan"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    className={iconBtn}
                    disabled={i === items.length - 1}
                    onClick={() => onChange(move(items, i, i + 1))}
                    aria-label="Geser ke belakang"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  className={dangerIconBtn}
                  onClick={() => onChange(items.filter((_, x) => x !== i))}
                  aria-label="Hapus foto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={() => fileRef.current?.click()}
        className={btnSmall}
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <ImagePlus className="w-4 h-4" />
        )}
        {busy ? "Mengupload…" : "Tambah foto (bisa banyak sekaligus)"}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => add(e.target.files)}
      />
      {err && <p className="text-xs font-semibold text-rose-600">{err}</p>}
    </div>
  );
}

// ----------------------------------------------------------------- tabel harga

const cellInput =
  "w-full min-w-[110px] px-3 py-2 rounded-lg text-sm border border-muted bg-background text-primary focus:outline-none focus:border-secondary";

function PriceTableInput({
  value,
  onChange,
}: {
  value: PriceTableState;
  onChange: (v: PriceTableState) => void;
}) {
  const { categories, rows } = value;
  const update = (patch: Partial<PriceTableState>) =>
    onChange({ ...value, ...patch });

  const addCategory = () =>
    update({
      categories: [...categories, ""],
      rows: rows.map((r) => ({ ...r, prices: [...r.prices, ""] })),
    });

  const removeCategory = (ci: number) =>
    update({
      categories: categories.filter((_, x) => x !== ci),
      rows: rows.map((r) => ({
        ...r,
        prices: r.prices.filter((_, x) => x !== ci),
      })),
    });

  const addRow = () =>
    update({
      rows: [
        ...rows,
        { _key: uid(), paxRange: "", prices: categories.map(() => "") },
      ],
    });

  return (
    <div className="space-y-4 border border-muted rounded-2xl p-4 bg-muted/10">
      <div>
        <label className="text-xs font-semibold text-muted-foreground block mb-1">
          Catatan di atas tabel (opsional)
        </label>
        <input
          type="text"
          value={value.subNote}
          onChange={(e) => update({ subNote: e.target.value })}
          placeholder="Harga berikut berlaku untuk paket private tour."
          className={inputCls}
        />
      </div>

      {categories.length === 0 ? (
        <p className="text-xs text-muted-foreground leading-relaxed">
          Tabel harga memungkinkan pelanggan memilih kategori (misal tipe hotel)
          dan jumlah peserta di halaman detail. Mulai dengan menambah kolom
          kategori, misalnya &quot;Tanpa Hotel&quot;, &quot;Hotel Bintang
          3&quot;. Jika paket hanya punya satu harga, biarkan kosong.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-muted bg-background">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/40">
                <th className="p-2 text-xs font-bold text-primary w-36">
                  Peserta
                </th>
                {categories.map((cat, ci) => (
                  <th key={ci} className="p-2 align-top">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={cat}
                        placeholder="Nama kolom"
                        onChange={(e) =>
                          update({
                            categories: categories.map((c, x) =>
                              x === ci ? e.target.value : c,
                            ),
                          })
                        }
                        className={`${cellInput} font-bold`}
                      />
                      <button
                        type="button"
                        className={dangerIconBtn}
                        onClick={() => removeCategory(ci)}
                        aria-label="Hapus kolom"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={row._key} className="border-t border-muted">
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.paxRange}
                      placeholder="2-3 pax"
                      onChange={(e) =>
                        update({
                          rows: rows.map((r, x) =>
                            x === ri ? { ...r, paxRange: e.target.value } : r,
                          ),
                        })
                      }
                      className={cellInput}
                    />
                  </td>
                  {categories.map((_, ci) => (
                    <td key={ci} className="p-2">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={row.prices[ci] ?? ""}
                        placeholder="Rp"
                        onChange={(e) =>
                          update({
                            rows: rows.map((r, x) =>
                              x === ri
                                ? {
                                    ...r,
                                    prices: categories.map((__, k) =>
                                      k === ci
                                        ? e.target.value
                                        : (r.prices[k] ?? ""),
                                    ),
                                  }
                                : r,
                            ),
                          })
                        }
                        className={cellInput}
                      />
                    </td>
                  ))}
                  <td className="p-2">
                    <button
                      type="button"
                      className={dangerIconBtn}
                      onClick={() =>
                        update({ rows: rows.filter((_, x) => x !== ri) })
                      }
                      aria-label="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={addCategory} className={btnSmall}>
          <Plus className="w-4 h-4" />
          Tambah kolom kategori
        </button>
        {categories.length > 0 && (
          <button type="button" onClick={addRow} className={btnSmall}>
            <Plus className="w-4 h-4" />
            Tambah baris peserta
          </button>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------- itinerary

function ItineraryInput({
  value,
  onChange,
}: {
  value: ItineraryState;
  onChange: (v: ItineraryState) => void;
}) {
  const items = value ?? [];
  const patch = (i: number, p: Partial<ItineraryState[number]>) =>
    onChange(items.map((it, x) => (x === i ? { ...it, ...p } : it)));

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div
          key={item._key}
          className="border border-muted rounded-2xl p-4 bg-muted/10 space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={item.day}
              onChange={(e) => patch(i, { day: e.target.value })}
              placeholder="HARI 1"
              className={`${inputCls} sm:w-32`}
            />
            <input
              type="text"
              value={item.title}
              onChange={(e) => patch(i, { title: e.target.value })}
              placeholder="Judul kegiatan hari ini"
              className={inputCls}
            />
          </div>
          <textarea
            rows={4}
            value={item.activities}
            onChange={(e) => patch(i, { activities: e.target.value })}
            placeholder="Satu kegiatan per baris"
            className={`${inputCls} resize-y leading-relaxed`}
          />
          <div className="flex gap-1.5">
            <button
              type="button"
              className={iconBtn}
              disabled={i === 0}
              onClick={() => onChange(move(items, i, i - 1))}
              aria-label="Naikkan"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              className={iconBtn}
              disabled={i === items.length - 1}
              onClick={() => onChange(move(items, i, i + 1))}
              aria-label="Turunkan"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              className={`${dangerIconBtn} ml-auto`}
              onClick={() => onChange(items.filter((_, x) => x !== i))}
              aria-label="Hapus hari"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className={btnSmall}
        onClick={() =>
          onChange([
            ...items,
            {
              _key: uid(),
              day: `HARI ${items.length + 1}`,
              title: "",
              activities: "",
            },
          ])
        }
      >
        <Plus className="w-4 h-4" />
        Tambah hari
      </button>
    </div>
  );
}

// ------------------------------------------------------------------- dispatcher

export function FieldRenderer({
  field,
  value,
  onChange,
  error,
  slugPrefix,
}: {
  field: FieldDef;
  value: any;
  onChange: (v: any) => void;
  error?: string;
  slugPrefix: string;
}) {
  let input: ReactNode;
  switch (field.type) {
    case "string":
      input = <StringInput field={field} value={value} onChange={onChange} />;
      break;
    case "text":
      input = <TextInput field={field} value={value} onChange={onChange} />;
      break;
    case "number":
      input = <NumberInput field={field} value={value} onChange={onChange} />;
      break;
    case "select":
      input = <SelectInput field={field} value={value} onChange={onChange} />;
      break;
    case "lines":
      input = <LinesInput field={field} value={value} onChange={onChange} />;
      break;
    case "date":
      input = <DateInput field={field} value={value} onChange={onChange} />;
      break;
    case "richtext":
      input = <RichTextEditor value={value ?? ""} onChange={onChange} />;
      break;
    case "slug":
      input = (
        <SlugInput
          field={field}
          value={value}
          onChange={onChange}
          prefix={slugPrefix}
        />
      );
      break;
    case "image":
      input = <ImageInput value={value} onChange={onChange} />;
      break;
    case "gallery":
      input = <GalleryInput value={value} onChange={onChange} />;
      break;
    case "priceTable":
      input = <PriceTableInput value={value} onChange={onChange} />;
      break;
    case "itinerary":
      input = <ItineraryInput value={value} onChange={onChange} />;
      break;
  }
  return (
    <FieldShell field={field} error={error}>
      {input}
    </FieldShell>
  );
}
