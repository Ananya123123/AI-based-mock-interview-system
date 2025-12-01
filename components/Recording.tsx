"use client";

import React, { useState } from "react";
import { toast } from "sonner";
 
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLoading } from "@/contexts/LoadingContext";
import { NO_10_WORDS } from "@/text/ErrorText";
import { ANSWER_SAVED_SUCCESSFULLY } from "@/text/RegularText";

interface RecordingProps {
  questions: any[];
  activeQuestion: number;
  interviewInfo: any;
}

const Recording: React.FC<RecordingProps> = ({ questions = [], activeQuestion, interviewInfo }) => {
  const [userAnswer, setUserAnswer] = useState("");
  const { isLoading, setIsLoading } = useLoading();

  const saveAnswer = async () => {
    if (userAnswer.trim().length < 10) {
      toast(NO_10_WORDS);
      return;
    }

    try {
      setIsLoading(true);
      const questionText = questions[activeQuestion]?.question;

      if (!questionText) {
        toast("❌ Question not found");
        return;
      }

      // Request feedback from server endpoint which calls the AI using server-side API key
      const fbRes = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: questionText, userAns: userAnswer }),
      });

      if (!fbRes.ok) {
        console.error("⚠ Feedback API error:", await fbRes.text());
        toast("⚠ Could not get feedback from server");
        return;
      }

      const responseData = await fbRes.json();

      // Save to DB via API
      const res = await fetch("/api/saveAnswer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mockIdRef: interviewInfo?.mockId,
          question: questionText,
          userAnswer,
          feedback: responseData?.feedback || "No feedback",
          rating: Number(responseData?.rating) || 0,
          correctAns: responseData?.correctAns || "Not available",
          userEmail: interviewInfo?.userEmail || "unknown",
          createdAt: new Date().toISOString(),
        }),
      });

      const data = await res.json();
      if (!data.success) {
        toast("❌ Failed to save answer");
        return;
      }

      toast(ANSWER_SAVED_SUCCESSFULLY);
      setUserAnswer("");
    } catch (err) {
      console.error("❌ Error saving answer:", err);
      toast("❌ Failed to save answer");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 mt-4">
      <Textarea
        value={userAnswer}
        onChange={(e) => setUserAnswer(e.target.value)}
        placeholder="Type your answer here..."
        className="min-h-[120px]"
      />
      <Button onClick={saveAnswer} disabled={isLoading}>
        Submit Answer
      </Button>
    </div>
  );
};

export default Recording;
