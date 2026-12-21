/**
 * Autentikasi dashboard (khusus server).
 * - Password di-hash dengan scrypt (bawaan Node, tanpa dependency tambahan).
 * - Sesi = JWT HS256 bertanda tangan di cookie httpOnly.
 * - Daftar admin dibaca dari environment variable.
 */
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "jt_admin";
const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 hari

// ----------------------------------------------------------------- password

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [alg, saltHex, hashHex] = stored.split(":");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  if (expected.length === 0) return false;
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

// hash palsu agar waktu proses sama baik email ada maupun tidak
const DUMMY_HASH = `scrypt:${"00".repeat(16)}:${"00".repeat(64)}`;

// ------------------------------------------------------------------- admins

type Admin = { email: string; hash: string };

export function listAdmins(): Admin[] {
  const admins: Admin[] = [];
  for (const suffix of ["", "_2", "_3"]) {
    const email = process.env[`ADMIN_EMAIL${suffix}`]?.trim().toLowerCase();
    const hash = process.env[`ADMIN_PASSWORD_HASH${suffix}`]?.trim();
    if (email && hash) admins.push({ email, hash });
  }
  return admins;
}

export function checkLogin(email: string, password: string): boolean {
  const admin = listAdmins().find((a) => a.email === email.trim().toLowerCase());
  const ok = verifyPassword(password, admin?.hash ?? DUMMY_HASH);
  return Boolean(admin) && ok;
}

// ------------------------------------------------------------------ session

function secretKey(): Uint8Array {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET belum diset atau kurang dari 32 karakter.",
    );
  }
  return new TextEncoder().encode(s);
}

export async function createSession(email: string): Promise<void> {
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function getSession(): Promise<{ email: string } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });
    const email = String(payload.email ?? "").toLowerCase();
    // admin yang sudah dihapus dari env otomatis kehilangan akses
    if (!listAdmins().some((a) => a.email === email)) return null;
    return { email };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
