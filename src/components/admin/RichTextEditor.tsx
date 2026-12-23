"use client";

/**
 * Editor visual artikel (Tiptap). Hasilnya HTML yang dibersihkan lagi di server
 * saat disimpan (lihat src/lib/blog/html.ts), jadi hanya format di bawah ini yang
 * benar-benar tersimpan: judul bagian H2/H3, tebal, miring, garis bawah, daftar,
 * kutipan, garis pemisah, link, dan gambar.
 */
import { useEffect, useRef, useState } from "react";
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Check,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
  X,
} from "lucide-react";
import { sanityRefToUrl, uploadImage } from "@/lib/admin/upload-client";
import styles from "@/components/blog/blog-prose.module.css";

type Props = {
  value: string;
  onChange: (html: string) => void;
};

const btn = (active = false) =>
  `inline-flex items-center justify-center w-9 h-9 rounded-lg text-primary transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
    active ? "bg-primary text-white" : "hover:bg-muted/60"
  }`;

const smallInput =
  "flex-1 min-w-0 px-3 py-2 bg-background rounded-lg text-sm border border-muted focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20";

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    immediatelyRender: false, // hindari mismatch hydration di Next.js
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // fitur yang tidak diizinkan di artikel dimatikan, supaya tampilan editor = hasil akhir
        code: false,
        codeBlock: false,
        strike: false,
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: "noopener noreferrer" },
        },
      }),
      Image.configure({ inline: false }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: `${styles.prose} min-h-[320px] px-4 sm:px-6 py-5 focus:outline-none`,
        "aria-label": "Isi artikel",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.isEmpty ? "" : editor.getHTML());
    },
  });

  if (!editor) {
    return <div className="h-80 rounded-xl border border-muted bg-muted/20 animate-pulse" />;
  }
  return <EditorChrome editor={editor} />;
}

/** Toolbar + area tulis. Dipisah supaya useEditorState selalu menerima editor yang sudah siap. */
function EditorChrome({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  // status tombol (aktif/tidak) — di Tiptap v3 harus dilanggan lewat useEditorState
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      h2: editor.isActive("heading", { level: 2 }),
      h3: editor.isActive("heading", { level: 3 }),
      bullet: editor.isActive("bulletList"),
      ordered: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      link: editor.isActive("link"),
      image: editor.isActive("image"),
      imageAlt: (editor.getAttributes("image").alt as string) ?? "",
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  useEffect(() => {
    if (!linkOpen) return;
    setLinkUrl((editor.getAttributes("link").href as string) ?? "");
  }, [linkOpen, editor]);

  function applyLink() {
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const href = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url) ? url : `https://${url}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkOpen(false);
  }

  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const img = await uploadImage(file);
      const src = sanityRefToUrl(img.asset._ref);
      if (!src) throw new Error("Alamat gambar tidak dikenali.");
      editor.chain().focus().setImage({ src, alt: "" }).run();
      // pilih gambar yang baru disisipkan supaya kolom "Deskripsi gambar" langsung muncul
      let pos = -1;
      editor.state.doc.descendants((node, p) => {
        if (node.type.name === "image" && node.attrs.src === src) pos = p;
      });
      if (pos >= 0) editor.chain().setNodeSelection(pos).run();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gambar gagal.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border border-muted bg-background focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition">
      {/* Toolbar */}
      <div
        className="sticky top-14 lg:top-0 z-10 bg-background/95 backdrop-blur rounded-t-xl border-b border-muted px-2 py-1.5 flex flex-wrap items-center gap-0.5"
        // klik tombol tidak boleh memindahkan fokus dari area tulis (teks yang dipilih tetap terpilih)
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) e.preventDefault();
        }}
      >
        <button type="button" title="Judul bagian (H2)" aria-label="Judul bagian besar" className={btn(state.h2)} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="w-4 h-4" />
        </button>
        <button type="button" title="Sub judul (H3)" aria-label="Sub judul" className={btn(state.h3)} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="w-4 h-4" />
        </button>
        <span className="w-px h-5 bg-muted mx-1" />
        <button type="button" title="Tebal" aria-label="Tebal" className={btn(state.bold)} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" title="Miring" aria-label="Miring" className={btn(state.italic)} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic className="w-4 h-4" />
        </button>
        <button type="button" title="Garis bawah" aria-label="Garis bawah" className={btn(state.underline)} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <span className="w-px h-5 bg-muted mx-1" />
        <button type="button" title="Daftar poin" aria-label="Daftar poin" className={btn(state.bullet)} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List className="w-4 h-4" />
        </button>
        <button type="button" title="Daftar nomor" aria-label="Daftar nomor" className={btn(state.ordered)} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="w-4 h-4" />
        </button>
        <button type="button" title="Kutipan" aria-label="Kutipan" className={btn(state.quote)} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quote className="w-4 h-4" />
        </button>
        <button type="button" title="Garis pemisah" aria-label="Garis pemisah" className={btn()} onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-px h-5 bg-muted mx-1" />
        <button type="button" title="Tambah link" aria-label="Tambah link" className={btn(state.link || linkOpen)} onClick={() => setLinkOpen((o) => !o)}>
          <Link2 className="w-4 h-4" />
        </button>
        <button type="button" title="Sisipkan gambar" aria-label="Sisipkan gambar" className={btn()} disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
        </button>
        <span className="w-px h-5 bg-muted mx-1" />
        <button type="button" title="Urungkan" aria-label="Urungkan" className={btn()} disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          <Undo2 className="w-4 h-4" />
        </button>
        <button type="button" title="Ulangi" aria-label="Ulangi" className={btn()} disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          <Redo2 className="w-4 h-4" />
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickImage} />
      </div>

      {/* Bar link */}
      {linkOpen && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-muted bg-muted/20">
          <Link2 className="w-4 h-4 text-secondary shrink-0" />
          <input
            autoFocus
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://… atau /paket-wisata"
            aria-label="Alamat link"
            className={smallInput}
          />
          <button type="button" title="Terapkan link" aria-label="Terapkan link" className={btn()} onClick={applyLink}>
            <Check className="w-4 h-4" />
          </button>
          {state.link && (
            <button
              type="button"
              title="Hapus link"
              aria-label="Hapus link"
              className={btn()}
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                setLinkOpen(false);
              }}
            >
              <Link2Off className="w-4 h-4" />
            </button>
          )}
          <button type="button" title="Tutup" aria-label="Tutup" className={btn()} onClick={() => setLinkOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bar teks alternatif — muncul saat gambar dipilih */}
      {state.image && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-muted bg-accent/10">
          <ImagePlus className="w-4 h-4 text-secondary shrink-0" />
          <input
            type="text"
            value={state.imageAlt}
            maxLength={200}
            onChange={(e) =>
              editor.chain().updateAttributes("image", { alt: e.target.value }).run()
            }
            placeholder="Deskripsikan gambar ini (penting untuk SEO)"
            aria-label="Deskripsi gambar"
            className={smallInput}
          />
          <button
            type="button"
            title="Hapus gambar"
            aria-label="Hapus gambar"
            className={btn()}
            onClick={() => editor.chain().focus().deleteSelection().run()}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="px-4 py-2 text-xs font-semibold text-rose-600 border-b border-muted bg-rose-50">
          {error}
        </p>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
