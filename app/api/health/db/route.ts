import { NextResponse } from "next/server";
import { getPool, initSchema } from "@/lib/mysql";

export async function GET() {
  try {
    await initSchema();
    const pool = getPool();
    const [rows] = await pool.query("SELECT 1 as ok");
    return NextResponse.json({ ok: true, rows });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}

