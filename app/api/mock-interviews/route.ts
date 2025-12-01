import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const resp = await db
      .insert(MockInterview)
      .values({
        mockId: body.mockId,
        jsonMockResp: body.jsonMockResp,
        jobDescription: body.jobDescription,
        jobPosition: body.jobPosition,
        jobExperience: body.jobExperience,
        createdBy: body.createdBy,
        createdAt: body.createdAt,
      })
      .returning({ mockId: MockInterview.mockId });

    return new Response(JSON.stringify(resp), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("❌ Failed to insert interview:", err);
    return new Response(JSON.stringify({ error: "Failed to insert interview" }), { status: 500 });
  }
}
