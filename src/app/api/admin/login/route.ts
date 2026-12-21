import { checkLogin, createSession, listAdmins } from "@/lib/admin/auth";
import { json } from "@/lib/admin/api";

export const runtime = "nodejs";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return json({ error: "Email dan password wajib diisi." }, 400);
  }

  if (listAdmins().length === 0) {
    return json(
      {
        error:
          "Server belum dikonfigurasi: ADMIN_EMAIL dan ADMIN_PASSWORD_HASH belum diset.",
      },
      500,
    );
  }

  if (!checkLogin(email, password)) {
    await sleep(600); // memperlambat tebak-tebakan password
    return json({ error: "Email atau password salah." }, 401);
  }

  try {
    await createSession(email.trim().toLowerCase());
  } catch (e) {
    console.error("Gagal membuat sesi:", e);
    return json(
      { error: "Server belum dikonfigurasi: cek ADMIN_SESSION_SECRET (min. 32 karakter)." },
      500,
    );
  }
  return json({ ok: true });
}
