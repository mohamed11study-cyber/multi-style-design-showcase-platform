import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { title?: string; priority?: number } | null;
  const title = body?.title?.trim();
  if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });
  const priority = Math.min(3, Math.max(1, Number(body?.priority ?? 1)));
  const [row] = await db.insert(tasks).values({ title: title.slice(0, 140), priority }).returning();
  return NextResponse.json(row, { status: 201 });
}

export async function PATCH(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: number; done?: boolean } | null;
  if (!body?.id || typeof body.done !== "boolean") {
    return NextResponse.json({ error: "id and done required" }, { status: 400 });
  }
  const [row] = await db.update(tasks).set({ done: body.done }).where(eq(tasks.id, body.id)).returning();
  return NextResponse.json(row ?? null);
}

export async function DELETE(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(tasks).where(eq(tasks.id, id));
  return NextResponse.json({ ok: true });
}
