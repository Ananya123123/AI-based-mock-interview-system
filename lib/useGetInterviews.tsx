"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

export default function useGetInterviews() {
  const { user } = useUser();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    async function fetchData() {
      try {
        const email = user?.primaryEmailAddress?.emailAddress;
        if (!email) throw new Error("User email not found");

        // ✅ FIXED ENDPOINT
        const res = await fetch(`/api/interviews?email=${email}`);
        if (!res.ok) throw new Error("Failed to fetch interviews");

        const data = await res.json();
        setInterviews(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user]);

  return [interviews, loading, error] as const;
}
