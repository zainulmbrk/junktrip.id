// Pencocokan filter "tipe layanan" dari kotak pencarian Hero (?type=...).
// Longgar terhadap variasi tulisan di dashboard (huruf besar/kecil, sinonim).

const KEYWORDS: Record<string, { any: string[]; not?: string[] }> = {
  // Mobil
  "dengan-driver": {
    any: ["dengan driver", "driver", "sopir", "supir"],
    not: ["tanpa driver", "tanpa sopir", "tanpa supir"],
  },
  "lepas-kunci": { any: ["lepas kunci", "self drive", "self-drive", "selfdrive"] },
  vip: { any: ["vip", "mewah", "luxury"] },
  // Motor
  automatic: { any: ["automatic", "otomatis", "matic", "scoopy", "vario"] },
  "big-scooter": { any: ["big scooter", "nmax", "pcx", "xmax", "aerox"] },
  manual: { any: ["manual", "trail", "klx", "crf"] },
};

export function matchesVehicleType(type: string, texts: Array<string | undefined | null>): boolean {
  if (!type) return true;
  const key = type.toLowerCase().trim();
  const rule = KEYWORDS[key] ?? { any: [key.replace(/-/g, " ")] };
  return texts.some((t) => {
    const s = (t ?? "").toLowerCase();
    if (!s) return false;
    if (rule.not?.some((n) => s.includes(n))) return false;
    return rule.any.some((k) => s.includes(k));
  });
}
