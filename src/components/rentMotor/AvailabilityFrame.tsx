import type { ReactNode } from "react";

const LABEL: Record<string, string> = {
  disewa: "Sedang Disewa",
  perawatan: "Dalam Perawatan",
};

/** Urutan tampil: unit tersedia dulu, yang disewa/perawatan di bawah (urutan lain tetap). */
export function sortByAvailability<T extends { availability?: string }>(list: T[]): T[] {
  const rank = (v?: string) => (v && LABEL[v] ? 1 : 0);
  return [...list].sort((a, b) => rank(a.availability) - rank(b.availability));
}

/**
 * Membungkus kartu kendaraan. Unit yang sedang disewa / perawatan diberi label
 * dan tampilan lebih pudar. Tombol Pesan WA di kartu tetap bisa dipakai
 * (pelanggan bisa menanyakan jadwal kosong).
 */
export default function AvailabilityFrame({
  status,
  children,
}: {
  status?: string;
  children: ReactNode;
}) {
  const label = status ? LABEL[status] : undefined;
  return (
    <div className="relative flex flex-col [&>*]:flex-1">
      {label ? (
        <>
          <div className="flex flex-col opacity-70 grayscale-[40%] [&>*]:flex-1">
            {children}
          </div>
          <span className="absolute top-4 right-4 z-10 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-md">
            {label}
          </span>
        </>
      ) : (
        children
      )}
    </div>
  );
}
