import { destroySession } from "@/lib/admin/auth";
import { json } from "@/lib/admin/api";

export const runtime = "nodejs";

export async function POST() {
  await destroySession();
  return json({ ok: true });
}
