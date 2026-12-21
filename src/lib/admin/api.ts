import { NextResponse } from "next/server";
import { getSession } from "./auth";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

/**
 * Pastikan request berasal dari admin yang sudah login dan dari origin yang sama.
 * Mengembalikan Response error kalau gagal, atau null kalau boleh lanjut.
 */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  const origin = req.headers.get("origin");
  if (origin) {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      /* origin rusak */
    }
    if (!host || originHost !== host) {
      return json({ error: "Origin tidak diizinkan." }, 403);
    }
  }

  const session = await getSession();
  if (!session) {
    return json({ error: "Sesi habis. Silakan login ulang." }, 401);
  }
  return null;
}

export const isValidDocId = (id: string) =>
  /^[A-Za-z0-9_.-]{1,128}$/.test(id) && !id.startsWith("drafts.");
