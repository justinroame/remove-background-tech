import { isAdmin } from "@/lib/adminSession";
import { db } from "@/lib/db";

export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const r = await db.execute("SELECT NOW()");
    return Response.json({ ok: true, result: r });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) });
  }
}
