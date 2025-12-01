import { NextResponse } from "next/server";
import { parseAIResponse } from "@/utils/parseAIResponse";

export async function POST(req: Request) {
  try {
    // Accept { question, userAns } from the client. The server will ask the model
    // to return a JSON object with rating, feedback and an ideal/correct answer.
    const { question, userAns } = await req.json();

    if (!question || !userAns) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const prompt = `
You are an interviewer evaluating a candidate.
Question: ${question}
User Answer: ${userAns}

Please provide a JSON object ONLY (no commentary) with the following fields:
{
  "rating": number,         // 1-5 integer
  "feedback": string,       // one short constructive feedback sentence
  "correctAns": string      // an ideal short/concise model answer
}

Return only valid JSON. Do not include any surrounding text or Markdown.
`;
    // Add an explicit example to the prompt to encourage strict JSON output
    // (this helps models reliably return the exact keys we expect)
    const example = `
Example output (exactly this shape):
{
  "rating": 4,
  "feedback": "Good answer — you covered key concepts; add a brief example.",
  "correctAns": "An RDBMS stores data in tables with rows and columns; MySQL is an open-source RDBMS that uses SQL and supports transactions (ACID)."
}
Return only the JSON object above (do not add any explanation).
`;
    const fullPrompt = prompt + "\n" + example;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] }),
      }
    );

    const data = await response.json();
    // Try several common paths for model output depending on API shape
    const aiText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.text ||
      data?.output?.[0]?.content?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.text ||
      JSON.stringify(data);
    // Use parser to robustly parse AI output
    // Only log raw/cleaned AI output when DEBUG_AI_LOGS=true in server env —
    // by default we avoid printing raw model responses.
    const { parsed, cleaned } = parseAIResponse(aiText);
    if (process.env.DEBUG_AI_LOGS === "true") {
      try {
        console.log('AI raw response (truncated):', aiText?.substring?.(0, 1000));
      } catch (e) {
        console.log('AI raw response could not be logged');
      }
      console.log('Parsed AI output keys:', parsed ? Object.keys(parsed) : parsed);
      if (cleaned && cleaned.length > 0) console.log('Cleaned AI output (truncated):', cleaned.substring(0, 1000));
    }

    // Sanitize and normalize rating to an integer between 0 and 5
    let rawRating = parsed?.rating ?? parsed?.score ?? 0;
    let rating = 0;
    if (typeof rawRating === "string") {
      const m = rawRating.match(/(\d+)/);
      rating = m ? Number(m[1]) : 0;
    } else if (typeof rawRating === "number") {
      rating = Math.floor(rawRating);
    }
    if (!Number.isFinite(rating)) rating = 0;
    rating = Math.max(0, Math.min(5, rating));

    // Ensure we return a predictable object shape
    const result = {
      rating,
      feedback: (parsed?.feedback || parsed?.comment || "No feedback provided").toString(),
      correctAns: (parsed?.correctAns || parsed?.ideal || "Not available").toString(),
    };

    // If the model returned no useful data (or API key missing), fall back to a simple
    // heuristic evaluator so the user still gets a score/feedback.
    const hasUseful = (result.rating && result.rating > 0) || (result.feedback && result.feedback !== "No feedback provided") || (result.correctAns && result.correctAns !== "Not available");
    if (!hasUseful) {
      // Simple keyword-based heuristic that tailors feedback and ideal answer
      const heuristic = (questionText: string, userAnswerText: string) => {
        const ua = (userAnswerText || '').toLowerCase();

        // Derive keywords from the question to make the ideal answer and feedback contextual
        const qLower = (questionText || '').toLowerCase();
        const derivedKeywords: string[] = [];
        // common mapping: if question mentions certain concepts, add synonyms
        if (qLower.includes('database') || qLower.includes('rdbms')) {
          derivedKeywords.push('table', 'row', 'column', 'sql', 'primary key', 'foreign key', 'transaction', 'acid');
        }
        if (qLower.includes('mysql') || qLower.includes('mysql')) {
          derivedKeywords.push('mysql', 'sql', 'open-source', 'lamp');
        }
        if (qLower.includes('react') || qLower.includes('props') || qLower.includes('state')) {
          derivedKeywords.push('props', 'state', 'component', 'props vs state', 'react');
        }
        if (derivedKeywords.length === 0) {
          // fallback to a general set
          derivedKeywords.push('key', 'explain', 'example');
        }

        // score based on keyword matches in user answer
        let matches = 0;
        for (const k of derivedKeywords) {
          if (ua.includes(k)) matches++;
        }

        // also reward length (very short answers are likely incomplete)
        const lengthScore = Math.min(2, Math.floor((Math.min(300, ua.length) / 300) * 2));
        const rawScore = (matches / derivedKeywords.length) * 4 + lengthScore; // out of ~6
        let score = Math.max(1, Math.min(5, Math.round((rawScore / 6) * 5)));

        // Build contextual feedback
        const fbParts: string[] = [];
        if (score >= 4) {
          fbParts.push('Good answer — you covered key concepts.');
        } else {
          fbParts.push('This answer has incorrect points but could be improved.');
        }
        if (matches < derivedKeywords.length) {
          fbParts.push('Mention ' + derivedKeywords.filter(k => !ua.includes(k)).slice(0,3).join(', ') + ' to improve.');
        }
        fbParts.push('Be concise and add a short example when possible.');

        // Construct an ideal answer that references the question directly to vary per-question
        const ideal = `Ideal answer for: ${questionText} — Key points: ${Array.from(new Set(derivedKeywords)).slice(0,6).join(', ')}.`;

        return { rating: score, feedback: fbParts.join(' '), correctAns: ideal };
      };

      const fallback = heuristic(question, userAns);
      return NextResponse.json(fallback);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("❌ Feedback API error:", err);
    return NextResponse.json({ rating: 0, feedback: "Failed to generate feedback" });
  }
}
