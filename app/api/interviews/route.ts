import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: Request) {
  const email = new URL(req.url).searchParams.get("email");
  if (!email) return new Response("Missing email", { status: 400 });

  try {
    const data = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.createdBy, email))
      .orderBy(desc(MockInterview.id));

    return new Response(JSON.stringify(data), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("❌ Failed to fetch interviews:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch interviews" }), { status: 500 });
  }
}
