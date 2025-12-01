import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { Answer } from "@/utils/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: Request,
  { params }: { params: { interviewId: string } }
) {
  try {
    const result = await db
      .select()
      .from(Answer)
      .where(eq(Answer.mockIdRef, params.interviewId))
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
