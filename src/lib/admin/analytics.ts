/**
 * Mengambil data dari Google Analytics 4 lewat Data API (khusus server).
 *
 * - Autentikasi: service account (JWT RS256 ditandatangani dengan `jose`, tanpa SDK Google).
 * - Tanpa dependency tambahan: cukup `fetch`.
 * - Hasil di-cache di memori selama 5 menit supaya tidak menghabiskan kuota GA.
 */
import { SignJWT, importPKCS8 } from "jose";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const API = "https://analyticsdata.googleapis.com/v1beta";

/** Nama event yang dikirim trackWhatsAppClick() di website. */
export const WA_EVENT = "click_whatsapp";

const CACHE_MS = 5 * 60 * 1000;

export class AnalyticsError extends Error {}

// ------------------------------------------------------------------- config

type Config = { propertyId: string; clientEmail: string; privateKey: string };

export function getAnalyticsConfig(): Config | null {
  const propertyId = process.env.GA_PROPERTY_ID?.trim();
  const clientEmail = process.env.GA_CLIENT_EMAIL?.trim();
  const rawKey = process.env.GA_PRIVATE_KEY?.trim();
  if (!propertyId || !clientEmail || !rawKey) return null;

  return {
    propertyId: propertyId.replace(/^properties\//, ""),
    clientEmail,
    // .env sering menyimpan baris baru sebagai "\n" literal, dan kadang diapit kutip
    privateKey: rawKey.replace(/^["']|["']$/g, "").replace(/\\n/g, "\n"),
  };
}

// -------------------------------------------------------------------- token

let tokenCache: { token: string; expires: number } | null = null;
let tokenInFlight: Promise<string> | null = null;

/** Permintaan paralel berbagi satu proses ambil token. */
function accessToken(cfg: Config): Promise<string> {
  if (tokenCache && tokenCache.expires > Date.now() + 60_000) {
    return Promise.resolve(tokenCache.token);
  }
  tokenInFlight ??= fetchToken(cfg).finally(() => {
    tokenInFlight = null;
  });
  return tokenInFlight;
}

async function fetchToken(cfg: Config): Promise<string> {
  let key;
  try {
    key = await importPKCS8(cfg.privateKey, "RS256");
  } catch {
    throw new AnalyticsError(
      "GA_PRIVATE_KEY tidak valid. Salin utuh nilai private_key dari file JSON (diawali -----BEGIN PRIVATE KEY-----).",
    );
  }

  const assertion = await new SignJWT({ scope: SCOPE })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(cfg.clientEmail)
    .setAudience(TOKEN_URL)
    .setIssuedAt()
    .setExpirationTime("55m")
    .sign(key);

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new AnalyticsError(
      `Google menolak kredensial service account (${data.error_description || data.error || res.status}). Periksa GA_CLIENT_EMAIL dan GA_PRIVATE_KEY.`,
    );
  }

  tokenCache = {
    token: data.access_token,
    expires: Date.now() + (Number(data.expires_in) || 3600) * 1000,
  };
  return tokenCache.token;
}

// ------------------------------------------------------------------- report

type RawReport = {
  rows?: {
    dimensionValues?: { value: string }[];
    metricValues?: { value: string }[];
  }[];
};
type Row = { dims: string[]; mets: number[] };

const toRows = (r: RawReport): Row[] =>
  (r.rows ?? []).map((x) => ({
    dims: (x.dimensionValues ?? []).map((d) => d.value),
    mets: (x.metricValues ?? []).map((m) => Number(m.value) || 0),
  }));

async function runReport(cfg: Config, body: object): Promise<Row[]> {
  const token = await accessToken(cfg);
  const res = await fetch(`${API}/properties/${cfg.propertyId}:runReport`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    const detail: string = err?.error?.message ?? res.statusText;
    if (res.status === 403) {
      throw new AnalyticsError(
        `Akses ditolak oleh Google Analytics. Pastikan (1) "Google Analytics Data API" sudah di-enable di Google Cloud, dan (2) ${cfg.clientEmail} sudah ditambahkan sebagai Viewer di GA. Detail: ${detail}`,
      );
    }
    if (res.status === 404 || /property/i.test(detail)) {
      throw new AnalyticsError(
        `Property GA tidak ditemukan. GA_PROPERTY_ID harus berupa ANGKA (bukan ID "G-XXXX"). Detail: ${detail}`,
      );
    }
    throw new AnalyticsError(`Google Analytics error ${res.status}: ${detail}`);
  }
  return toRows((await res.json()) as RawReport);
}

// ------------------------------------------------------------------ tanggal

const tzFmt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Makassar" });

/** Tanggal "YYYY-MM-DD" (zona WITA) dengan selisih hari dari hari ini. */
export const ymd = (offsetDays: number, now = Date.now()): string =>
  tzFmt.format(new Date(now + offsetDays * 86_400_000));

// ------------------------------------------------------------------ filters

const notDashboard = {
  notExpression: {
    filter: {
      fieldName: "pagePath",
      stringFilter: { matchType: "BEGINS_WITH", value: "/dashboard" },
    },
  },
};
const waOnly = {
  filter: {
    fieldName: "eventName",
    stringFilter: { matchType: "EXACT", value: WA_EVENT },
  },
};
const and = (...expressions: object[]) => ({ andGroup: { expressions } });

// -------------------------------------------------------------------- types

export type Pair = { cur: number; prev: number };
export type DailyPoint = { date: string; users: number; views: number };
export type Item = { label: string; value: number };

export type AnalyticsData = {
  days: number;
  from: string;
  to: string;
  totals: {
    users: Pair;
    views: Pair;
    sessions: Pair;
    /** null = gagal dimuat */
    whatsapp: Pair | null;
  };
  daily: DailyPoint[];
  pages: Item[] | null;
  channels: Item[] | null;
  /** sumber / medium terperinci, mis. "instagram / social" */
  sources: Item[] | null;
  devices: Item[] | null;
  countries: Item[] | null;
  /** null = custom dimension event_label belum didaftarkan di GA */
  whatsappItems: Item[] | null;
};

// ---------------------------------------------------------------- the query

const cache = new Map<number, { at: number; data: AnalyticsData }>();

export async function getAnalytics(days: number): Promise<AnalyticsData> {
  const hit = cache.get(days);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

  const cfg = getAnalyticsConfig();
  if (!cfg) throw new AnalyticsError("Konfigurasi Google Analytics belum diisi.");
  if (!/^\d+$/.test(cfg.propertyId)) {
    throw new AnalyticsError(
      'GA_PROPERTY_ID harus berupa angka (Property ID), bukan ID "G-XXXX". Lihat di GA → Admin → Property details.',
    );
  }

  const cur = { startDate: ymd(-(days - 1)), endDate: ymd(0) };
  const prev = { startDate: ymd(-(days * 2 - 1)), endDate: ymd(-days) };
  const bothRanges = [
    { ...cur, name: "cur" },
    { ...prev, name: "prev" },
  ];

  const top = (
    dimension: string,
    metric: string,
    limit: number,
    extra: object = {},
  ) =>
    runReport(cfg, {
      dateRanges: [cur],
      dimensions: [{ name: dimension }],
      metrics: [{ name: metric }],
      dimensionFilter: notDashboard,
      orderBys: [{ metric: { metricName: metric }, desc: true }],
      limit,
      ...extra,
    }).then((rows) => rows.map((r) => ({ label: r.dims[0], value: r.mets[0] })));

  // Bagian inti: kalau gagal, seluruh halaman menampilkan error.
  const [summaryRows, dailyRows] = await Promise.all([
    runReport(cfg, {
      dateRanges: bothRanges,
      metrics: [
        { name: "activeUsers" },
        { name: "screenPageViews" },
        { name: "sessions" },
      ],
      dimensionFilter: notDashboard,
    }),
    runReport(cfg, {
      dateRanges: [cur],
      dimensions: [{ name: "date" }],
      metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
      dimensionFilter: notDashboard,
      orderBys: [{ dimension: { dimensionName: "date" } }],
      limit: 400,
    }),
  ]);

  // Bagian tambahan: kalau gagal, cukup bagian itu yang kosong.
  const [wa, pages, channels, sources, devices, countries, waItems] =
    await Promise.allSettled([
      runReport(cfg, {
        dateRanges: bothRanges,
        metrics: [{ name: "eventCount" }],
        dimensionFilter: and(waOnly, notDashboard),
      }),
      top("pagePath", "screenPageViews", 8),
      top("sessionDefaultChannelGroup", "sessions", 8),
      top("sessionSourceMedium", "sessions", 10),
      top("deviceCategory", "sessions", 5),
      top("country", "activeUsers", 6),
      runReport(cfg, {
        dateRanges: [cur],
        dimensions: [{ name: "customEvent:event_label" }],
        metrics: [{ name: "eventCount" }],
        dimensionFilter: and(waOnly, notDashboard),
        orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
        limit: 8,
      }).then((rows) =>
        rows
          .filter((r) => r.dims[0] && r.dims[0] !== "(not set)")
          .map((r) => ({ label: r.dims[0], value: r.mets[0] })),
      ),
    ]);

  const ok = <T>(r: PromiseSettledResult<T>): T | null =>
    r.status === "fulfilled" ? r.value : null;

  // dengan dateRanges bernama, GA menambahkan dimensi "dateRange" di baris pertama
  const pick = (rows: Row[], name: string, i: number): number =>
    rows.find((r) => r.dims.includes(name))?.mets[i] ?? 0;
  const pair = (rows: Row[], i: number): Pair => ({
    cur: pick(rows, "cur", i),
    prev: pick(rows, "prev", i),
  });

  // isi hari kosong dengan 0 supaya grafik utuh
  const byDate = new Map<string, Row>();
  for (const r of dailyRows) {
    const d = r.dims[0]; // YYYYMMDD
    byDate.set(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, r);
  }
  const daily: DailyPoint[] = Array.from({ length: days }, (_, i) => {
    const date = ymd(-(days - 1) + i);
    const r = byDate.get(date);
    return { date, users: r?.mets[0] ?? 0, views: r?.mets[1] ?? 0 };
  });

  const waRows = ok(wa);
  const waItemsRows = ok(waItems);

  const data: AnalyticsData = {
    days,
    from: cur.startDate,
    to: cur.endDate,
    totals: {
      users: pair(summaryRows, 0),
      views: pair(summaryRows, 1),
      sessions: pair(summaryRows, 2),
      whatsapp: waRows ? pair(waRows, 0) : null,
    },
    daily,
    pages: ok(pages),
    channels: ok(channels),
    sources: ok(sources),
    devices: ok(devices),
    countries: ok(countries),
    whatsappItems: waItemsRows,
  };

  cache.set(days, { at: Date.now(), data });
  return data;
}
