/**
 * Validasi + normalisasi input dashboard di SERVER.
 * Hanya field yang ada di config yang diteruskan ke Sanity, tipe data dipaksa
 * sesuai skema, jadi body request yang aneh tidak bisa menulis field sembarang.
 */
import { randomUUID } from "node:crypto";
import { slugify, type FieldDef, type ResourceDef } from "./config";
import { htmlToText, sanitizeBodyHtml } from "@/lib/blog/html";
import { toWaNumber } from "@/lib/site-settings-data";

export type SanitizeResult = {
  set: Record<string, unknown>;
  unset: string[];
  errors: Record<string, string>;
};

type Cleaned =
  | { value: unknown; empty?: false; error?: undefined }
  | { empty: true; value?: undefined; error?: undefined }
  | { error: string; value?: undefined; empty?: undefined };

const EMPTY: Cleaned = { empty: true };
const fail = (error: string): Cleaned => ({ error });

const isObj = (v: unknown): v is Record<string, any> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const asStr = (v: unknown, max = 5000): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** null = kosong, NaN = tidak valid */
const asNum = (v: unknown): number | null => {
  if (v === "" || v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : NaN;
};

const newKey = () => randomUUID().replace(/-/g, "").slice(0, 12);

function makeKeyPicker() {
  const seen = new Set<string>();
  return (k: unknown) => {
    let key =
      typeof k === "string" && /^[A-Za-z0-9_-]{1,32}$/.test(k) ? k : newKey();
    while (seen.has(key)) key = newKey();
    seen.add(key);
    return key;
  };
}

const ASSET_REF = /^image-[A-Za-z0-9]+-\d+x\d+-[a-z0-9]+$/;

function cleanImage(v: unknown, withCaption = false): Record<string, any> | null {
  if (!isObj(v)) return null;
  const ref = v.asset?._ref;
  if (typeof ref !== "string" || !ASSET_REF.test(ref)) return null;

  const out: Record<string, any> = {
    _type: "image",
    asset: { _type: "reference", _ref: ref },
  };

  // pertahankan hotspot/crop yang sudah diatur sebelumnya (mis. dari Studio)
  if (isObj(v.hotspot)) {
    const h = v.hotspot;
    const nums = [h.x, h.y, h.height, h.width].map(Number);
    if (nums.every(Number.isFinite)) {
      out.hotspot = {
        _type: "sanity.imageHotspot",
        x: nums[0],
        y: nums[1],
        height: nums[2],
        width: nums[3],
      };
    }
  }
  if (isObj(v.crop)) {
    const c = v.crop;
    const nums = [c.top, c.bottom, c.left, c.right].map(Number);
    if (nums.every(Number.isFinite)) {
      out.crop = {
        _type: "sanity.imageCrop",
        top: nums[0],
        bottom: nums[1],
        left: nums[2],
        right: nums[3],
      };
    }
  }
  if (withCaption) {
    const caption = asStr(v.caption, 200);
    if (caption) out.caption = caption;
  }
  return out;
}

function cleanLines(v: unknown): string[] {
  return Array.isArray(v)
    ? v
        .map((x) => asStr(x, 500))
        .filter(Boolean)
        .slice(0, 100)
    : [];
}

function cleanField(f: FieldDef, raw: unknown): Cleaned {
  switch (f.type) {
    case "string":
    case "text": {
      const limit = f.maxLength ?? (f.type === "text" ? 5000 : 300);
      const trimmed = typeof raw === "string" ? raw.trim() : "";
      if (f.maxLength && trimmed.length > f.maxLength)
        return fail(`Maksimal ${f.maxLength} karakter (sekarang ${trimmed.length})`);
      const s = asStr(raw, limit);
      if (!s) return EMPTY;
      if (f.kind === "phone") {
        const n = toWaNumber(s);
        return n
          ? { value: n }
          : fail("Nomor tidak valid. Contoh: 087839761812 atau +6287839761812");
      }
      if (f.kind === "email") {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)
          ? { value: s }
          : fail("Format email tidak valid");
      }
      if (f.kind === "url") {
        try {
          const u = new URL(s);
          if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
        } catch {
          return fail("Alamat harus lengkap, diawali https://");
        }
        return { value: s };
      }
      return { value: s };
    }

    case "date": {
      const s = asStr(raw, 20);
      if (!s) return EMPTY;
      const d = new Date(`${s}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(s) ||
        Number.isNaN(d.getTime()) ||
        d.toISOString().slice(0, 10) !== s
      )
        return fail("Tanggal tidak valid");
      return { value: s };
    }

    case "richtext": {
      if (typeof raw !== "string" || !raw.trim()) return EMPTY;
      if (raw.length > 400_000) return fail("Artikel terlalu panjang");
      const html = sanitizeBodyHtml(raw);
      // kosong kalau tidak ada teks dan tidak ada gambar
      if (!htmlToText(html) && !html.includes("<img")) return EMPTY;
      return { value: html };
    }

    case "number": {
      const n = asNum(raw);
      if (n === null) return EMPTY;
      if (Number.isNaN(n)) return fail("Harus berupa angka");
      if (f.min !== undefined && n < f.min) return fail(`Minimal ${f.min}`);
      if (f.max !== undefined && n > f.max) return fail(`Maksimal ${f.max}`);
      return { value: n };
    }

    case "select": {
      const s = asStr(raw, 100);
      if (!s) return EMPTY;
      if (!f.options?.some((o) => o.value === s))
        return fail("Pilihan tidak valid");
      return { value: s };
    }

    case "lines": {
      const arr = cleanLines(raw);
      return arr.length ? { value: arr } : EMPTY;
    }

    case "slug": {
      const s = slugify(asStr(raw, 200));
      return s ? { value: { _type: "slug", current: s } } : EMPTY;
    }

    case "image": {
      if (raw === null || raw === undefined || raw === "") return EMPTY;
      const img = cleanImage(raw);
      return img ? { value: img } : fail("Gambar tidak valid, upload ulang");
    }

    case "gallery": {
      if (!Array.isArray(raw) || raw.length === 0) return EMPTY;
      const pick = makeKeyPicker();
      const out: Record<string, any>[] = [];
      for (const item of raw.slice(0, 40)) {
        const img = cleanImage(item, true);
        if (!img) return fail("Ada foto galeri yang tidak valid");
        out.push({ ...img, _key: pick(isObj(item) ? item._key : undefined) });
      }
      return { value: out };
    }

    case "priceTable": {
      if (!isObj(raw)) return EMPTY;
      const categories = Array.isArray(raw.categories)
        ? raw.categories.map((c) => asStr(c, 100))
        : [];
      const rowsIn = Array.isArray(raw.rows) ? raw.rows : [];

      if (categories.length === 0 && rowsIn.length === 0) return EMPTY;
      if (categories.some((c) => !c))
        return fail("Ada nama kolom yang masih kosong");
      if (categories.length === 0)
        return fail("Tambahkan minimal 1 kolom kategori harga");
      if (categories.length > 12) return fail("Maksimal 12 kolom");

      const pick = makeKeyPicker();
      const rows: Record<string, any>[] = [];
      for (const [i, r] of rowsIn.slice(0, 40).entries()) {
        if (!isObj(r)) return fail(`Baris ${i + 1} tidak valid`);
        const paxRange = asStr(r.paxRange, 100);
        const pricesIn = Array.isArray(r.prices) ? r.prices : [];
        if (!paxRange) return fail(`Baris ${i + 1}: jumlah peserta belum diisi`);
        if (pricesIn.length !== categories.length)
          return fail(`Baris ${i + 1}: jumlah harga tidak sama dengan jumlah kolom`);
        const prices: number[] = [];
        for (const p of pricesIn) {
          const n = asNum(p);
          if (n === null || Number.isNaN(n) || n < 0)
            return fail(`Baris ${i + 1} (${paxRange}): ada harga yang kosong atau tidak valid`);
          prices.push(n);
        }
        rows.push({ _type: "priceRow", _key: pick(r._key), paxRange, prices });
      }
      const subNote = asStr(raw.subNote, 300);
      return {
        value: {
          ...(subNote ? { subNote } : {}),
          categories,
          rows,
        },
      };
    }

    case "itinerary": {
      if (!Array.isArray(raw) || raw.length === 0) return EMPTY;
      const pick = makeKeyPicker();
      const out: Record<string, any>[] = [];
      for (const [i, d] of raw.slice(0, 30).entries()) {
        if (!isObj(d)) return fail(`Hari ke-${i + 1} tidak valid`);
        const day = asStr(d.day, 50);
        const title = asStr(d.title, 200);
        const activities = cleanLines(d.activities);
        if (!day && !title && activities.length === 0) continue;
        if (!day || !title)
          return fail(`Hari ke-${i + 1}: label hari dan judul wajib diisi`);
        out.push({
          _type: "dayPlan",
          _key: pick(d._key),
          day,
          title,
          ...(activities.length ? { activities } : {}),
        });
      }
      return out.length ? { value: out } : EMPTY;
    }

    default:
      return fail("Tipe field tidak dikenal");
  }
}

export function sanitize(
  def: ResourceDef,
  input: Record<string, unknown>,
): SanitizeResult {
  const set: Record<string, unknown> = {};
  const unset: string[] = [];
  const errors: Record<string, string> = {};

  for (const f of def.fields) {
    const res = cleanField(f, input?.[f.name]);
    if (res.error) {
      errors[f.name] = res.error;
    } else if (res.empty) {
      if (f.required) errors[f.name] = "Wajib diisi";
      else unset.push(f.name);
    } else {
      set[f.name] = res.value;
    }
  }
  return { set, unset, errors };
}
