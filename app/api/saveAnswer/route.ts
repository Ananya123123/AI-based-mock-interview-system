import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { Answer } from "@/utils/schema";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      mockIdRef,
      question,
      correctAns,
      userAnswer,
      feedback,
      rating,
      userEmail,
      createdAt,
    } = body;

    if (!mockIdRef || !question || !userAnswer) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await db.insert(Answer).values({
      mockIdRef,
      question,
      correctAns,
      userAnswer,
      feedback,
      rating,
      userEmail,
      createdAt,
    });

    // Log saved answer for debugging (temporary)
    console.log('Saved answer:', { mockIdRef, question, userAnswer: userAnswer?.slice?.(0,200), feedback: feedback?.slice?.(0,200), rating, createdAt });

    return NextResponse.json({ success: true, message: "Answer saved successfully" });
  } catch (error) {
    console.error("❌ Error saving answer:", error);
    return NextResponse.json({ error: "Failed to save answer" }, { status: 500 });
  }
}




