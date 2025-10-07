import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/mysql";
import { getAuth } from "@/utils/auth";

const itemSchema = z.object({
  ciphertextB64: z.string(),
  ivB64: z.string(),
  saltB64: z.string(),
});

export async function GET() {
  const auth = getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const pool = getPool();
  const uid = Number(auth.uid);
  const [rows]: any = await pool.query("SELECT id, owner_id, ciphertext_b64, iv_b64, salt_b64, created_at, updated_at FROM vault_items WHERE owner_id = ? ORDER BY updated_at DESC", [uid]);
  const items = rows.map((r: any) => ({ _id: String(r.id), ownerId: String(r.owner_id), ciphertextB64: r.ciphertext_b64, ivB64: r.iv_b64, saltB64: r.salt_b64, createdAt: r.created_at, updatedAt: r.updated_at }));
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = itemSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const pool = getPool();
  const uid = Number(auth.uid);
  const [res]: any = await pool.query(
    "INSERT INTO vault_items (owner_id, ciphertext_b64, iv_b64, salt_b64) VALUES (?, ?, ?, ?)",
    [uid, parsed.data.ciphertextB64, parsed.data.ivB64, parsed.data.saltB64]
  );
  return NextResponse.json({ ok: true, id: String(res.insertId) });
}

export async function PUT(req: NextRequest) {
  const auth = getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const schema = z.object({ id: z.string() }).and(itemSchema);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { id, ...rest } = parsed.data as any;
  const pool = getPool();
  const uid = Number(auth.uid);
  const [res]: any = await pool.query(
    "UPDATE vault_items SET ciphertext_b64 = ?, iv_b64 = ?, salt_b64 = ? WHERE id = ? AND owner_id = ?",
    [rest.ciphertextB64, rest.ivB64, rest.saltB64, id, uid]
  );
  if (res.affectedRows === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const pool = getPool();
  const uid = Number(auth.uid);
  const [res]: any = await pool.query("DELETE FROM vault_items WHERE id = ? AND owner_id = ?", [id, uid]);
  if (res.affectedRows === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

