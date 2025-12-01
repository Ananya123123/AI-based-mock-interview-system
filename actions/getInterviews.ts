"use server";

import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq, desc } from "drizzle-orm";

// ✅ Server-only function to fetch interviews by user email
export async function getInterviewsByUser(email: string) {
  try {
    const data = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.createdBy, email))
      .orderBy(desc(MockInterview.id));

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch interviews:", error);
    throw new Error("Failed to fetch interviews");
  }
}
