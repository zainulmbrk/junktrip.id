"use client";

import { useEffect, useRef, useState } from "react";
import {
  fmtDateLong,
  fmtDateShort,
  fmtNum,
  fmtTick,
} from "@/lib/admin/format";

export type TrendPoint = { date: string; users: number; views: number };

const METRICS = [
  { key: "users", label: "Pengunjung" },
  { key: "views", label: "Tampilan halaman" },
] as const;
type MetricKey = (typeof METRICS)[number]["key"];

// margin plot; lebar kanvas SVG mengikuti lebar kartu (lihat di komponen)
const PR = 20;
const PT = 16;
const PB = 34;

/** Batas atas sumbu Y yang "bulat", dengan 4 interval. */
function niceScale(maxVal: number): { top: number; step: number } {
  const raw = Math.max(maxVal, 4) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ??
    10 * mag) as number;
  return { top: step * 4, step };
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export default function TrendChart({ data }: { data: TrendPoint[] }) {
  const [metric, setMetric] = useState<MetricKey>("users");
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(760);
  const boxRef = useRef<HTMLDivElement>(null);

  // Kanvas SVG dibuat sama lebar dengan kartu, jadi teks sumbu tetap 11px
  // di ponsel (bukan ikut mengecil bersama gambar).
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () =>
      setWidth(Math.max(280, Math.round(el.getBoundingClientRect().width)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = width < 480;
  const W = width;
  const H = narrow ? 250 : 300;
  const PL = narrow ? 44 : 52;
  const gaps = narrow ? 3 : 5; // jumlah interval label sumbu X

  const label = METRICS.find((m) => m.key === metric)!.label;
  const n = data.length;
  const values = data.map((d) => d[metric]);
  const total = values.reduce((a, b) => a + b, 0);
  const { top, step } = niceScale(Math.max(...values, 0));

  const x = (i: number) => PL + (n === 1 ? 0.5 : i / (n - 1)) * (W - PL - PR);
  const y = (v: number) => PT + (1 - v / top) * (H - PT - PB);

  const line = values
    .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join("");
  const area = `${line}L${x(n - 1).toFixed(1)} ${y(0)}L${x(0).toFixed(1)} ${y(0)}Z`;

  const ticks = [0, 1, 2, 3, 4].map((k) => k * step);
  const xIdx = [
    ...new Set(
      Array.from({ length: gaps + 1 }, (_, k) =>
        Math.round((k * (n - 1)) / gaps),
      ),
    ),
  ];

  function onMove(e: React.PointerEvent) {
    const box = boxRef.current;
    if (!box || n === 0) return;
    const r = box.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((vx - PL) / (W - PL - PR)) * (n - 1));
    setHover(clamp(i, 0, n - 1));
  }

  const active = hover !== null ? data[hover] : null;
  const tipLeft = hover !== null ? clamp((x(hover) / W) * 100, 14, 86) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
            Tren harian
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {label}: <b className="text-primary">{fmtNum(total)}</b> pada periode
            ini
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Pilih metrik"
          className="inline-flex p-1 rounded-xl bg-muted/50 border border-muted"
        >
          {METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={metric === m.key}
              onClick={() => setMetric(m.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                metric === m.key
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={boxRef}
        className="relative w-full select-none"
        style={{ touchAction: "pan-y" }}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block"
          role="img"
          aria-label={`Grafik garis ${label.toLowerCase()} per hari, ${fmtDateShort(data[0].date)} sampai ${fmtDateShort(data[n - 1].date)}`}
          style={{ ["--series" as string]: "var(--color-secondary, #257de0)" }}
        >
          {/* gridline + label sumbu Y */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PL}
                x2={W - PR}
                y1={y(t)}
                y2={y(t)}
                stroke="currentColor"
                strokeOpacity={t === 0 ? 0.25 : 0.12}
                strokeWidth={1}
                className="text-primary"
              />
              <text
                x={PL - 10}
                y={y(t)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-muted-foreground"
                fontSize={11}
              >
                {fmtTick(t)}
              </text>
            </g>
          ))}

          {/* label sumbu X */}
          {xIdx.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 10}
              textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
              className="fill-muted-foreground"
              fontSize={11}
            >
              {fmtDateShort(data[i].date)}
            </text>
          ))}

          {/* area 10% + garis 2px */}
          <path d={area} fill="var(--series)" fillOpacity={0.1} />
          <path
            d={line}
            fill="none"
            stroke="var(--series)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* titik akhir selalu tampil (diberi cincin warna permukaan) */}
          <circle
            cx={x(n - 1)}
            cy={y(values[n - 1])}
            r={4}
            fill="var(--series)"
            stroke="var(--color-background, #fff)"
            strokeWidth={2}
          />

          {/* crosshair + titik hover */}
          {hover !== null && (
            <g pointerEvents="none">
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={PT}
                y2={y(0)}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={1}
                className="text-primary"
              />
              <circle
                cx={x(hover)}
                cy={y(values[hover])}
                r={5}
                fill="var(--series)"
                stroke="var(--color-background, #fff)"
                strokeWidth={2}
              />
            </g>
          )}
        </svg>

        {active && hover !== null && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl bg-primary text-white px-3 py-2 shadow-lg text-xs whitespace-nowrap"
            style={{
              left: `${tipLeft}%`,
              top: `${(y(values[hover]) / H) * 100}%`,
              marginTop: -58,
            }}
          >
            <div className="font-semibold text-white/70">
              {fmtDateLong(active.date)}
            </div>
            <div className="font-bold">
              {fmtNum(values[hover])} {label.toLowerCase()}
            </div>
          </div>
        )}
      </div>

      <details className="mt-3 group">
        <summary className="text-xs font-bold text-secondary cursor-pointer hover:text-primary w-fit">
          Lihat sebagai tabel
        </summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-muted">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/40 sticky top-0">
              <tr>
                <th className="p-2 font-bold text-primary">Tanggal</th>
                <th className="p-2 font-bold text-primary text-right">
                  Pengunjung
                </th>
                <th className="p-2 font-bold text-primary text-right">
                  Tampilan halaman
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.date} className="border-t border-muted">
                  <td className="p-2 text-muted-foreground">
                    {fmtDateLong(d.date)}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    {fmtNum(d.users)}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    {fmtNum(d.views)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
