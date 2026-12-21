#!/usr/bin/env node
/**
 * Membuat nilai ADMIN_PASSWORD_HASH dan ADMIN_SESSION_SECRET.
 *
 *   node scripts/hash-password.mjs "password-rahasia-anda"
 *
 * Format hash HARUS sama dengan src/lib/admin/auth.ts (scrypt:<salt>:<hash>).
 */
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];

if (!password) {
  console.error('Pemakaian: node scripts/hash-password.mjs "password-anda"');
  process.exit(1);
}
if (password.length < 10) {
  console.error("Password minimal 10 karakter.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);

console.log("\nTempel ke .env.local dan ke Environment Variables di Vercel:\n");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${hash.toString("hex")}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString("hex")}`);
console.log("\n(ADMIN_SESSION_SECRET cukup dibuat sekali; jangan dibagikan.)\n");
