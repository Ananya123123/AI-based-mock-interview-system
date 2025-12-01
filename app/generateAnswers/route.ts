// app/api/generateAnswers/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { questions } = await req.json();

    if (!questions || !Array.isArray(questions)) {
      return NextResponse.json({ error: "Questions are missing" }, { status: 400 });
    }

    const prompt = `
You are a professional interviewer. Provide short, correct answers for the following questions:
${questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}
Return the result in JSON format as:
{
  "answers": ["answer1", "answer2", "answer3", ...]
}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(aiText);

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("❌ Error generating answers:", err);
    return NextResponse.json({ error: "Failed to generate answers" }, { status: 500 });
  }
}
