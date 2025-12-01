import { useEffect, useState } from "react";

export default function useGetInterviewDetails(interviewId: string) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchInterview() {
      try {
        const res = await fetch(`/api/interview/${interviewId}`);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Unknown error");
        }
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        console.error("Fetch error:", err.message);
        setError(err.message);
        setData(null);
      }
    }

    if (interviewId) {
      fetchInterview();
    }
  }, [interviewId]);

  return { data, error };
}