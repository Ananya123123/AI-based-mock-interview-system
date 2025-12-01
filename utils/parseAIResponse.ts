export function parseAIResponse(rawText: string) {
  // Remove code block markers if present
  let cleaned = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

  // Sometimes the model returns extra text before/after the JSON.
  // Try a best-effort extraction of the first JSON object in the string.
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const possibleJson = cleaned.substring(firstBrace, lastBrace + 1);
    try {
      const parsed = JSON.parse(possibleJson);
      return {
        parsed,
        cleaned,
      };
    } catch (err) {
      // If normal JSON parse failed, try to extract main fields with regexes.
      // This handles responses like: feedback: "...", rating: 4, correctAns: "..."
      const feedbackMatch = possibleJson.match(/feedback\s*:\s*"([\s\S]*?)"/i);
      const ratingMatch = possibleJson.match(/rating\s*:\s*"?([0-9]+)\s*(?:\/?\s*[0-9]*)"?/i);
      const correctAnsMatch = possibleJson.match(/correctAns\s*:\s*"([\s\S]*?)"/i);

      if (feedbackMatch || ratingMatch || correctAnsMatch) {
        return {
          parsed: {
            feedback: feedbackMatch ? feedbackMatch[1].trim() : undefined,
            rating: ratingMatch ? Number(ratingMatch[1]) : undefined,
            correctAns: correctAnsMatch ? correctAnsMatch[1].trim() : undefined,
          },
          cleaned,
        };
      }
    }
  }

  // Final fallback: try to parse the whole cleaned string
  try {
    const parsed = JSON.parse(cleaned);
    return { parsed, cleaned };
  } catch (err) {
    // Not parseable -> return a sensible default
    return {
      parsed: {
        feedback: cleaned,
        rating: 0,
      },
      cleaned,
    };
  }
}

/*
Examples:

1) Normal JSON
rawText = '{"feedback":"Good job","rating":4}';
=> parsed = { feedback: 'Good job', rating: 4 }

2) JSON inside triple backticks
rawText = '```json\n{"feedback":"Nice","rating":5}\n```';
=> parsed = { feedback: 'Nice', rating: 5 }

3) Model outputs commentary + JSON
rawText = "Here is the analysis\n{ feedback: \"Helpful, but add details\", rating: 3 }\nThanks";
=> parsed = { feedback: 'Helpful, but add details', rating: 3 }

This helper makes feedback parsing more robust — use it wherever you take AI output
and store feedback/rating (e.g., in `components/Recording.tsx` and `app/api/feedback/route.ts`).
*/
