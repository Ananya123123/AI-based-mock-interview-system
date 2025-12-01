import { NextResponse } from "next/server";
import { generateInterviewPrompt } from "@/utils/GeminiAi";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return NextResponse.json({ error: "Missing prompt" }, { status: 400 });

    const questions = await generateInterviewPrompt(prompt);
    return NextResponse.json({ questions });
  } catch (err: any) {
    // Ensure we always return a JSON error body with a useful message
    const message = err?.message || (typeof err === 'string' ? err : 'Failed to generate questions');
    console.error("❌ /api/generateInterview error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
