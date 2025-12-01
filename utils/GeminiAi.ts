import { GoogleGenerativeAI } from "@google/generative-ai";

// Prefer a server-side env var `GEMINI_API_KEY`. Do NOT expose this to the client.
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not set. Please add GEMINI_API_KEY to .env.local and restart the dev server.");
}
const genAI = new GoogleGenerativeAI(apiKey || "");

/**
 * Generates mock interview questions using Gemini 2.5 Flash
 */
export async function generateInterviewPrompt(prompt: string) {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash", // ✅ your version
  });

  const fullPrompt = `
You are an AI interview generator. Generate ${
    process.env.NEXT_PUBLIC_REQUEST_QUESTIONS || 5
  } realistic technical interview questions.

⚠️ Return ONLY a valid JSON array in this format:
[
  {"question": "Question 1"},
  {"question": "Question 2"},
  {"question": "Question 3"}
]

❌ Do NOT include any text, commentary, or Markdown like \`\`\`json.
Only output valid JSON.

Job context:
${prompt}
`;

  try {
    if (!apiKey) throw new Error("GEMINI_API_KEY missing — cannot call Gemini API");

    const result = await model.generateContent(fullPrompt);
    let text = result.response.text();

    // 🧹 Clean up any accidental formatting
    text = text.replace(/```json/i, "").replace(/```/g, "").trim();

    // ✅ Parse the response safely
    const json = JSON.parse(text);
    if (!Array.isArray(json)) throw new Error("Response is not an array");
    return json;
  } catch (error: any) {
    // Log detailed info when available to help debugging invalid-key / API errors
    console.error("❌ Gemini JSON Parse Error:", error?.message || error);
    if (error?.response) console.error('API response:', error.response);
    // Rethrow so callers can decide how to react (we won't silently swallow the error)
    throw error;
  }
}
