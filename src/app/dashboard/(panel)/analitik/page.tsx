import Link from "next/link";
import {
  AlertCircle,
  ExternalLink,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  AnalyticsError,
  getAnalytics,
  getAnalyticsConfig,
  type AnalyticsData,
  type Item,
  type Pair,
} from "@/lib/admin/analytics";
import { fmtDateShort, fmtNum } from "@/lib/admin/format";
import BarList from "@/components/admin/BarList";
import TrendChart from "@/components/admin/TrendChart";
import { cardCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const RANGES = [7, 28, 90] as const;

const CHANNEL: Record<string, string> = {
  Direct: "Langsung",
  "Organic Search": "Pencarian organik",
  "Organic Social": "Media sosial",
  "Paid Search": "Iklan pencarian",
  "Paid Social": "Iklan media sosial",
  Referral: "Situs lain",
  Email: "Email",
  Unassigned: "Tidak terklasifikasi",
};
const DEVICE: Record<string, string> = {
  mobile: "Ponsel",
  desktop: "Komputer",
  tablet: "Tablet",
};

const rename = (items: Item[] | null, map: Record<string, string>) =>
  items?.map((i) => ({ ...i, label: map[i.label] ?? i.label })) ?? null;

// "instagram / social" -> "instagram · media sosial"
const MEDIUM: Record<string, string> = {
  organic: "pencarian",
  social: "media sosial",
  referral: "link dari situs lain",
  cpc: "iklan berbayar",
  paid: "iklan berbayar",
  email: "email",
  chat: "chat / pesan",
  "(none)": "tanpa medium",
  "(not set)": "tidak diketahui",
};

const prettySource = (items: Item[] | null) =>
  items?.map((i) => {
    const [source = "", medium = ""] = i.label.split(" / ");
    if (source === "(direct)") {
      return { ...i, label: "Langsung (ketik, bookmark, WA)" };
    }
    if (source === "(not set)") return { ...i, label: "Tidak diketahui" };
    const src = source;
    return { ...i, label: `${src} · ${MEDIUM[medium] ?? medium}` };
  }) ?? null;

const cleanCountry = (items: Item[] | null) =>
  items?.map((i) => ({
    ...i,
    label: i.label === "(not set)" ? "Tidak diketahui" : i.label,
  })) ?? null;

const cleanPages = (items: Item[] | null) =>
  items?.map((i) => ({
    ...i,
    label: i.label === "/" ? "Beranda (/)" : i.label,
  })) ?? null;

// --------------------------------------------------------------------- UI

function Delta({ pair, days }: { pair: Pair; days: number }) {
  if (pair.prev === 0) {
    return (
      <p className="text-xs text-muted-foreground mt-1">
        {pair.cur > 0 ? "Belum ada pembanding" : "—"}
      </p>
    );
  }
  const pct = Math.round(((pair.cur - pair.prev) / pair.prev) * 100);
  const Icon = pct > 0 ? TrendingUp : pct < 0 ? TrendingDown : Minus;
  const color =
    pct > 0
      ? "text-emerald-700"
      : pct < 0
        ? "text-rose-700"
        : "text-muted-foreground";
  return (
    <div className="mt-1">
      <p className={`text-xs font-bold flex items-center gap-1 ${color}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" />
        {pct > 0 ? "+" : ""}
        {pct}%
      </p>
      <p className="text-[11px] text-muted-foreground">
        vs {days} hari sebelumnya
      </p>
    </div>
  );
}

function Kpi({
  label,
  pair,
  days,
  note,
}: {
  label: string;
  pair: Pair | null;
  days: number;
  note?: string;
}) {
  return (
    <div className={`${cardCls} p-5`}>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="text-3xl font-extrabold text-primary mt-2 tabular-nums">
        {pair ? fmtNum(pair.cur) : "–"}
      </p>
      {pair ? (
        <Delta pair={pair} days={days} />
      ) : (
        <p className="text-xs text-muted-foreground mt-1">Tidak bisa dimuat</p>
      )}
      {note && <p className="text-xs text-muted-foreground mt-1">{note}</p>}
    </div>
  );
}

function Notice({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm leading-relaxed">
      <p className="font-bold flex items-center gap-2">
        <AlertCircle className="w-4 h-4" />
        {title}
      </p>
      <div className="mt-2 space-y-2">{children}</div>
    </div>
  );
}

function SetupGuide() {
  const code = "px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs";
  return (
    <Notice title="Analitik belum dihubungkan ke Google Analytics">
      <p>Pengaturan satu kali, sekitar 10 menit:</p>
      <ol className="list-decimal pl-5 space-y-1.5">
        <li>
          Buka <b>console.cloud.google.com</b>, pilih/buat project, lalu
          aktifkan <b>Google Analytics Data API</b> (APIs &amp; Services →
          Library).
        </li>
        <li>
          IAM &amp; Admin → <b>Service Accounts</b> → Create. Setelah jadi, buka
          tab <b>Keys</b> → Add key → JSON, lalu unduh file-nya.
        </li>
        <li>
          Di Google Analytics: <b>Admin → Property access management</b> →
          tambahkan email service account (
          <span className={code}>client_email</span> di file JSON) dengan peran{" "}
          <b>Viewer</b>.
        </li>
        <li>
          Catat <b>Property ID</b> (angka) di Admin → Property details.
        </li>
        <li>
          Isi 3 variabel di <span className={code}>.env.local</span> dan Vercel:
          <ul className="list-disc pl-5 mt-1 space-y-0.5">
            <li>
              <span className={code}>GA_PROPERTY_ID</span> = Property ID
            </li>
            <li>
              <span className={code}>GA_CLIENT_EMAIL</span> = client_email dari
              JSON
            </li>
            <li>
              <span className={code}>GA_PRIVATE_KEY</span> = private_key dari
              JSON (salin utuh, termasuk baris BEGIN/END)
            </li>
          </ul>
        </li>
      </ol>
      <p>
        Restart server (atau Redeploy di Vercel), lalu muat ulang halaman ini.
      </p>
    </Notice>
  );
}

// ------------------------------------------------------------------- page

export default async function AnalitikPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const sp = await searchParams;
  const requested = Number(sp.range);
  const days = (RANGES as readonly number[]).includes(requested)
    ? requested
    : 28;

  let data: AnalyticsData | null = null;
  let error = "";
  const configured = getAnalyticsConfig() !== null;

  if (configured) {
    try {
      data = await getAnalytics(days);
    } catch (e) {
      console.error("Gagal memuat analitik:", e);
      error =
        e instanceof AnalyticsError
          ? e.message
          : "Terjadi kesalahan saat mengambil data Google Analytics.";
    }
  }

  const wa = data?.totals.whatsapp ?? null;
  const waRate =
    wa && data && data.totals.users.cur > 0
      ? ((wa.cur / data.totals.users.cur) * 100).toFixed(1).replace(".", ",")
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
            Analitik
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {data
              ? `${fmtDateShort(data.from)} – ${fmtDateShort(data.to)}, dibanding ${days} hari sebelumnya.`
              : "Pengunjung dan calon pelanggan website Anda."}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <nav
            aria-label="Rentang waktu"
            className="inline-flex p-1 rounded-xl bg-background border border-muted"
          >
            {RANGES.map((r) => (
              <Link
                key={r}
                href={`/dashboard/analitik?range=${r}`}
                aria-current={r === days ? "page" : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  r === days
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                {r} hari
              </Link>
            ))}
          </nav>
          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-muted bg-background hover:bg-muted/40 text-primary transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Buka Google Analytics
          </a>
        </div>
      </div>

      {!configured && <SetupGuide />}

      {configured && error && (
        <Notice title="Data analitik tidak bisa dimuat">
          <p>{error}</p>
        </Notice>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi label="Pengunjung" pair={data.totals.users} days={days} />
            <Kpi
              label="Tampilan halaman"
              pair={data.totals.views}
              days={days}
            />
            <Kpi label="Sesi" pair={data.totals.sessions} days={days} />
            <Kpi
              label="Klik WhatsApp"
              pair={wa}
              days={days}
              note={
                waRate
                  ? `${waRate}% dari pengunjung menghubungi Anda`
                  : undefined
              }
            />
          </div>

          <div className={`${cardCls} p-5 sm:p-6`}>
            <TrendChart data={data.daily} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`${cardCls} p-5 sm:p-6`}>
              <BarList
                title="Halaman terpopuler"
                subtitle="Berdasarkan tampilan halaman"
                items={cleanPages(data.pages)}
                labelWidth="w-44"
              />
            </div>

            <div className={`${cardCls} p-5 sm:p-6`}>
              {data.whatsappItems ? (
                <BarList
                  title="Paling sering diklik WhatsApp"
                  subtitle="Paket / armada yang membuat orang menghubungi Anda"
                  items={data.whatsappItems}
                  unit="klik"
                  labelWidth="w-44"
                  empty="Belum ada klik WhatsApp pada periode ini."
                />
              ) : (
                <section>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
                    Paling sering diklik WhatsApp
                  </h2>
                  <div className="mt-4 text-xs text-muted-foreground leading-relaxed space-y-2">
                    <p>
                      Total klik sudah terhitung di atas. Untuk melihat
                      rinciannya per paket/armada, daftarkan satu{" "}
                      <i>custom dimension</i> di Google Analytics (sekali saja):
                    </p>
                    <p className="font-semibold text-primary">
                      Admin → Custom definitions → Create custom dimension →
                      Scope: <b>Event</b>, Event parameter:{" "}
                      <code className="font-mono">event_label</code>.
                    </p>
                    <p>
                      Data baru terisi sejak dimension dibuat, bisa tertunda
                      hingga 24 jam.
                    </p>
                  </div>
                </section>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`${cardCls} p-5 sm:p-6`}>
              <BarList
                title="Asal trafik"
                subtitle="Sesi menurut sumber"
                items={rename(data.channels, CHANNEL)}
                labelWidth="w-28"
              />
            </div>
            <div className={`${cardCls} p-5 sm:p-6`}>
              <BarList
                title="Perangkat"
                subtitle="Sesi menurut jenis perangkat"
                items={rename(data.devices, DEVICE)}
                labelWidth="w-28"
              />
            </div>
            <div className={`${cardCls} p-5 sm:p-6`}>
              <BarList
                title="Negara"
                subtitle="Pengunjung terbanyak"
                items={cleanCountry(data.countries)}
                labelWidth="w-28"
              />
            </div>
          </div>

          <div className={`${cardCls} p-5 sm:p-6`}>
            <BarList
              title="Sumber terperinci"
              subtitle="Sesi menurut sumber dan medium: dari mana tepatnya pengunjung datang"
              items={prettySource(data.sources)}
              labelWidth="w-64"
              empty="Belum ada data sumber pada periode ini."
            />
            <p className="text-xs text-muted-foreground leading-relaxed mt-5 pt-4 border-t border-muted">
              <b className="text-primary">Agar sumbernya terbaca jelas</b>,
              tambahkan penanda di ujung link yang Anda bagikan, misalnya{" "}
              <code className="bg-muted/50 px-1 rounded">
                ?utm_source=instagram&amp;utm_medium=social
              </code>
              . Untuk WhatsApp pakai{" "}
              <code className="bg-muted/50 px-1 rounded">
                ?utm_source=whatsapp&amp;utm_medium=chat
              </code>
              . Tanpa penanda, klik dari WhatsApp dan chat tercatat sebagai
              &quot;Langsung&quot;.
            </p>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Sumber: Google Analytics 4. Data bisa tertunda beberapa jam dan
            disimpan sementara selama 5 menit. Kunjungan ke dashboard admin
            tidak dihitung. Pengunjung yang memakai ad-blocker atau menolak
            pelacakan tidak tercatat.
          </p>
        </>
      )}
    </div>
  );
}
