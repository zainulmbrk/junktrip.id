/**
 * Pembersih HTML artikel — KHUSUS SERVER.
 *
 * Isi artikel disimpan sebagai HTML. Semua HTML yang masuk dari dashboard dibersihkan
 * di sini (daftar tag/atribut yang diizinkan), jadi script atau tag aneh tidak bisa
 * tersimpan, bahkan kalau request ke API dibuat manual.
 */
import sanitizeHtml, { type IOptions } from "sanitize-html";
import { slugify } from "@/lib/admin/config";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Gambar hanya boleh dari CDN Sanity milik project ini. */
function sanityImageRe(): RegExp {
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const p = project ? escapeRe(project) : "[a-z0-9]+";
  return new RegExp(
    `^https://cdn\\.sanity\\.io/images/${p}/${escapeRe(dataset)}/[A-Za-z0-9]+-\\d+x\\d+\\.(?:jpg|jpeg|png|webp|gif)$`,
  );
}

const isInternal = (href: string) =>
  href.startsWith("/") ||
  href.startsWith("#") ||
  /^https?:\/\/(www\.)?junktrip\.id(\/|$)/i.test(href);

function baseOptions(): IOptions {
  const imgRe = sanityImageRe();
  return {
    allowedTags: [
      "h2",
      "h3",
      "p",
      "br",
      "strong",
      "em",
      "u",
      "s",
      "ul",
      "ol",
      "li",
      "blockquote",
      "hr",
      "a",
      "img",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = (attribs.href ?? "").trim();
        const out: Record<string, string> = href ? { href } : {};
        if (href && !isInternal(href) && !href.startsWith("mailto:") && !href.startsWith("tel:")) {
          out.target = "_blank";
          out.rel = "noopener noreferrer";
        }
        return { tagName, attribs: out };
      },
      img: (tagName, attribs) => {
        const src = (attribs.src ?? "").trim();
        const out: Record<string, string> = {
          src,
          alt: (attribs.alt ?? "").slice(0, 200),
        };
        const size = /-(\d+)x(\d+)\.[a-z]+$/.exec(src);
        if (size) {
          out.width = size[1];
          out.height = size[2];
        }
        return { tagName, attribs: out };
      },
    },
    exclusiveFilter: (frame) => {
      if (frame.tag === "img") return !imgRe.test(frame.attribs.src ?? "");
      // buang paragraf/judul kosong (Tiptap menyisakan <p></p> untuk baris kosong)
      if (["p", "h2", "h3", "li", "blockquote"].includes(frame.tag)) {
        return !frame.text.trim() && frame.mediaChildren.length === 0;
      }
      return false;
    },
  };
}

/** Bersihkan HTML dari editor sebelum disimpan ke Sanity. */
export function sanitizeBodyHtml(html: string): string {
  return (
    sanitizeHtml(html, baseOptions())
      // link yang alamatnya ditolak (mis. javascript:) tinggal teks biasa
      .replace(/<a(?![^>]*\bhref=)[^>]*>([\s\S]*?)<\/a>/g, "$1")
      .trim()
  );
}

/** Teks polos dari HTML (untuk hitung kata / cek kosong). */
export function htmlToText(html: string): string {
  // beri spasi di antara blok supaya kata antar-paragraf tidak menempel
  const spaced = html.replace(/<\/(p|h[1-6]|li|blockquote)>|<br\s*\/?>/gi, " $&");
  return sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export type Heading = { id: string; text: string; level: 2 | 3 };

export type PreparedArticle = {
  html: string;
  headings: Heading[];
  text: string;
  readingMinutes: number;
};

/**
 * Siapkan HTML untuk ditampilkan di halaman: bersihkan lagi (lapis kedua),
 * beri id pada judul (untuk daftar isi), dan optimalkan gambar.
 */
export function prepareArticle(raw: string): PreparedArticle {
  const clean = sanitizeBodyHtml(raw ?? "");
  const headings: Heading[] = [];
  const used = new Set<string>();

  let html = clean.replace(
    /<h([23])>([\s\S]*?)<\/h\1>/g,
    (_m, level: string, inner: string) => {
      const text = htmlToText(inner);
      let id = slugify(text) || `bagian-${headings.length + 1}`;
      let n = 2;
      while (used.has(id)) id = `${slugify(text) || "bagian"}-${n++}`;
      used.add(id);
      headings.push({ id, text, level: Number(level) as 2 | 3 });
      return `<h${level} id="${id}">${inner}</h${level}>`;
    },
  );

  html = html.replace(
    /<img ([^>]*?)src="(https:\/\/cdn\.sanity\.io\/[^"]+)"/g,
    (_m, before: string, src: string) =>
      `<img loading="lazy" decoding="async" ${before}src="${src}?w=1200&amp;auto=format"`,
  );

  const text = htmlToText(clean);
  const words = text ? text.split(" ").length : 0;
  return {
    html,
    headings,
    text,
    readingMinutes: Math.max(1, Math.round(words / 200)),
  };
}
