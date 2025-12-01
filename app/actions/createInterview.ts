// app/actions/createInterview.ts
"use server";

import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";

export async function createInterview({
  data,
  position,
  description,
  year,
  email,
}: {
  data: string;
  position: string;
  description: string;
  year: string;
  email: string;
}) {
  const resp = await db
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

  return resp[0];
}