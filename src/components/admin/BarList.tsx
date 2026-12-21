import { fmtNum } from "@/lib/admin/format";

export type BarItem = { label: string; value: number };

/**
 * Daftar peringkat horizontal. Satu warna (urutan = besar nilainya),
 * satu angka di ujung bar, nama lengkap tampil di tooltip bawaan browser.
 */
export default function BarList({
  title,
  subtitle,
  items,
  unit = "",
  empty = "Belum ada data pada periode ini.",
  labelWidth = "w-36",
}: {
  title: string;
  subtitle?: string;
  items: BarItem[] | null;
  unit?: string;
  empty?: string;
  labelWidth?: string;
}) {
  const max = Math.max(...(items ?? []).map((i) => i.value), 0);
  const total = (items ?? []).reduce((a, b) => a + b.value, 0);

  return (
    <section className="h-full">
      <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
        {title}
      </h2>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
      )}

      {items === null ? (
        <p className="text-xs text-muted-foreground mt-4">
          Data bagian ini belum bisa dimuat.
        </p>
      ) : items.length === 0 ? (
        <p className="text-xs text-muted-foreground mt-4">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {items.map((it) => {
            const pct = max > 0 ? (it.value / max) * 100 : 0;
            const share = total > 0 ? Math.round((it.value / total) * 100) : 0;
            return (
              <li
                key={it.label}
                title={`${it.label}: ${fmtNum(it.value)}${unit ? " " + unit : ""} (${share}%)`}
                className="group flex items-center gap-3 text-xs"
              >
                <span
                  className={`${labelWidth} shrink-0 truncate font-semibold text-primary`}
                >
                  {it.label}
                </span>
                <span className="flex-1 h-2.5 rounded-r-[4px] bg-muted/40 overflow-hidden">
                  <span
                    className="block h-full rounded-r-[4px] opacity-90 group-hover:opacity-100 transition-opacity"
                    style={{
                      width: `${Math.max(pct, it.value > 0 ? 2 : 0)}%`,
                      background: "var(--color-secondary, #257de0)",
                    }}
                  />
                </span>
                <span className="w-12 shrink-0 text-right font-bold tabular-nums text-primary">
                  {fmtNum(it.value)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
