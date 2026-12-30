import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { Answer } from "@/utils/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const interviewId = new URL(req.url).searchParams.get("interviewId");
    if (!interviewId) {
      return NextResponse.json(
        { error: "Missing interviewId" },
        { status: 400 }
      );
    }

    const result = await db
      .select()
      .from(Answer)
      .where(eq(Answer.mockIdRef, interviewId))
      .orderBy(Answer.id);

    return NextResponse.json(result);
  } catch (error) {
    console.error("❌ Error fetching answers:", error);
    return NextResponse.json(
      { error: "Failed to fetch answers" },
      { status: 500 }
    );
  }
}
