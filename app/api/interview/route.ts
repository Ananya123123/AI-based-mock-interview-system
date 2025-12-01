import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";

export async function POST(req: Request) {
  try {
    const { data, position, description, year, email } = await req.json();

    // Validate required fields
    if (!data || !position || !description || !year || !email) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newInterview = await db
      .insert(MockInterview)
      .values({
        mockId: uuidv4(),
        jsonMockResp: data,
        jobDescription: description,
        jobPosition: position,
        jobExperience: year,
        createdBy: email,
        createdAt: moment().format("DD-MM-yyyy"),
      })
      .returning({ mockId: MockInterview.mockId });

    return NextResponse.json(newInterview[0]);
  } catch (error) {
    console.error("❌ Error creating interview:", error);
    return NextResponse.json(
      { error: "Failed to create interview" },
      { status: 500 }
    );
  }
}
