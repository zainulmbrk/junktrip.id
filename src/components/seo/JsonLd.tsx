/** Menyisipkan data terstruktur (JSON-LD) untuk Google. Komponen server. */
export default function JsonLd({ data }: { data: unknown }) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          // "<" di-escape agar teks dari dashboard tidak bisa menutup tag <script>
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(d).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
}
