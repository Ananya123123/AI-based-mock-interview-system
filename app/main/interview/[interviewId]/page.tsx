"use client";
import { Button } from "@/components/ui/button";
import React from "react";
import { Lightbulb } from "lucide-react";
import { INFORMATION_ABOUT_THE_INTERVIEW } from "@/text/RegularText";
import Link from "next/link";
import useGetInterviewDetails from "@/lib/useGetInterviewDetails";
import { Skeleton } from "@/components/ui/skeleton";
import WebcamComponent from "@/components/WebcamComponent";

function Interview({ params }: { params: { interviewId: string } }) {
  const { data: interviewInfo, error } = useGetInterviewDetails(params.interviewId);

  if (error) {
    return (
      <div className="p-10 text-center text-red-500">
        ❌ Failed to load interview: {error}
      </div>
    );
  }

  if (!interviewInfo) {
    return (
      <div className="p-10 flex flex-col justify-center items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex flex-col space-y-3 my-20">
              <Skeleton className="h-[125px] w-[250px] rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
              </div>
              <Skeleton className="h-[125px] w-[250px] rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col lg:w-3/4">
      <h2 className="font-bold text-2xl">Ready to Mockup Interview</h2>
      <h2 className="text-gray-500">Check your Mockup Interview details</h2>
      <div className="flex justify-center items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="grid grid-cols-1 my-5 gap-5">
            <div className="flex flex-col p-5 rounded-lg border gap-5">
              <h2 className="text-lg">
                <strong>Job Position: </strong>
                {interviewInfo.jobPosition}
              </h2>
              <h2 className="text-lg">
                <strong>Job Description: </strong>
                {interviewInfo.jobDescription}
              </h2>
              <h2 className="text-lg">
                <strong>Job Experience: </strong>
                {interviewInfo.jobExperience} year(s)
              </h2>
            </div>
            <div className="flex flex-col p-5 rounded-lg text-yellow-700 border gap-5 bg-yellow-100">
              <h2 className="text-lg flex items-center">
                <Lightbulb className="h-7 w-7 mb-3" />
                <strong className="ml-2">Information</strong>
              </h2>
              <h2>{INFORMATION_ABOUT_THE_INTERVIEW}</h2>
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <WebcamComponent button={true} />
          </div>
        </div>
      </div>
      <Link href={`/main/interview/${params.interviewId}/start`}>
        <Button className="self-center">Let&#39;s start</Button>
      </Link>
    </div>
  );
}

export default Interview;