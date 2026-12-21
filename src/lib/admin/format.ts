// Format angka & tanggal yang aman dipakai di server maupun client
// (tidak bergantung pada locale browser, jadi tidak memicu hydration mismatch).

export const fmtNum = (n: number): string =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const trim1 = (x: number) => (+x.toFixed(1)).toString().replace(".", ",");

/** Angka ringkas untuk sumbu grafik: 9.500 / 12,5 rb / 1,2 jt */
export const fmtTick = (n: number): string =>
  n >= 1_000_000
    ? `${trim1(n / 1_000_000)} jt`
    : n >= 10_000
      ? `${trim1(n / 1_000)} rb`
      : fmtNum(n);

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** "2026-12-21" -> "21 Des" */
export const fmtDateShort = (iso: string): string => {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
};

/** "2026-12-21" -> "Sen, 21 Des 2026" */
export const fmtDateLong = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[dow]}, ${d} ${MONTHS[m - 1]} ${y}`;
};
