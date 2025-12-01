"use client"
import { AnswerType } from "@/type/answerType";
import { useEffect, useState } from "react";

function useGetAnswerDetails(interviewId: string) {
    const [answerInfo, setAnswer] = useState<AnswerType[] | null>(null)
    useEffect(() => {
        const getAnswerDetails = async () => {
            try {
                const res = await fetch(`/api/answers?mockId=${encodeURIComponent(interviewId)}`);
                if (!res.ok) {
                    console.error('Failed to fetch answers', await res.text());
                    setAnswer(null);
                    return;
                }
                const data = await res.json();
                if (data?.answers) {
                    setAnswer(data.answers as AnswerType[]);
                } else {
                    setAnswer(null);
                }
            } catch (error) {
                console.log(error)
                setAnswer(null);
            }
        };

        if (interviewId) getAnswerDetails();
    }, [interviewId]);

    return answerInfo
}

export default useGetAnswerDetails
