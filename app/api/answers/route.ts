import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { Answer } from "@/utils/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const mockId = url.searchParams.get("mockId");
    if (!mockId) return NextResponse.json({ error: "Missing mockId" }, { status: 400 });

    const rows = await db.select().from(Answer).where(eq(Answer.mockIdRef, mockId)).orderBy(Answer.id);
    return NextResponse.json({ success: true, answers: rows });
  } catch (err: any) {
    console.error("❌ /api/answers error:", err?.message || err);
    return NextResponse.json({ error: err?.message || "Failed to fetch answers" }, { status: 500 });
  }
}
