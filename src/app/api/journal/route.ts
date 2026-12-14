import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { journalEntries } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(journalEntries).orderBy(desc(journalEntries.createdAt)).limit(30);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { title?: string; body?: string } | null;
  const title = body?.title?.trim() || "Untitled";
  const text = body?.body?.trim();
  if (!text) return NextResponse.json({ error: "body required" }, { status: 400 });
  const words = text.split(/\s+/).filter(Boolean).length;
  const [row] = await db
    .insert(journalEntries)
    .values({ title: title.slice(0, 120), body: text.slice(0, 20000), words })
    .returning();
  return NextResponse.json(row, { status: 201 });
}

export async function DELETE(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(journalEntries).where(eq(journalEntries.id, id));
  return NextResponse.json({ ok: true });
}
