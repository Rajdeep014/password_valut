import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPool, initSchema } from "@/lib/mysql";
import bcrypt from "bcryptjs";

const schema = z.object({ email: z.string().email(), password: z.string().min(8).max(128) });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { email, password } = parsed.data;

  await initSchema();
  const pool = getPool();
  const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
  // @ts-ignore
  if (Array.isArray(rows) && rows.length > 0) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const passwordHash = await bcrypt.hash(password, 12);
  const [res]: any = await pool.query("INSERT INTO users (email, password_hash) VALUES (?, ?)", [email, passwordHash]);
  return NextResponse.json({ ok: true, userId: String(res.insertId) });
}

