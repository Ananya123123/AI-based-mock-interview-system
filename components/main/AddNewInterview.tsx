"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LoaderCircle } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CANCEL,
  EG_DEVELOPER,
  JOB_DESCRIPTION_FOR_NEW_INTERVIEW,
  NO_DATA_FOUND,
  POSITION,
  START_NEW_INTERVIEW,
  WHAT_MOCKUP_YOU_WANT,
  YEAR_OF_YOUR_EXPERIENCE,
  YOUR_NEED,
} from "@/text/RegularText";
import {
  JOB_DESCRIPTION,
  JOB_EXPERIENCE,
  JOB_POSITION,
} from "@/text/PromptText";
// Note: generateInterviewPrompt is server-side only. Use the server API route instead.

function AddNewInterview() {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState("");
  const [description, setDescription] = useState("");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const InputPrompt =
        JOB_POSITION + position + JOB_DESCRIPTION + description + JOB_EXPERIENCE + year;

      // Call server-side endpoint which will invoke the Gemini API
      const genResp = await fetch("/api/generateInterview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: InputPrompt }),
      });

      if (!genResp.ok) {
        const err = await genResp.json().catch(() => ({}));
        toast(NO_DATA_FOUND);
        console.error("❌ generateInterview failed:", err);
        return;
      }

      const genData = await genResp.json();
      const result = genData.questions || [];

      if (!result || result.length === 0) {
        toast(NO_DATA_FOUND);
        return;
      }

      const jsonString = JSON.stringify(result);

      // ✅ Call API route to save interview
      const resp = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: jsonString, position, description, year, email: user?.primaryEmailAddress?.emailAddress || "" }),
      });

      const responseData = await resp.json();

      if (responseData?.mockId) {
        toast.success("Interview created successfully!");
        router.push(`/main/interview/${responseData.mockId}`);
      } else {
        toast.error("Failed to create interview");
      }

      setOpen(false);
    } catch (error) {
      console.error("❌ Error in AddNewInterview:", error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        onClick={() => setOpen(true)}
        className="p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all"
      >
        <p className="text-lg font-semibold text-center">{START_NEW_INTERVIEW}</p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {WHAT_MOCKUP_YOU_WANT}
            </DialogTitle>
            <DialogDescription>{YOUR_NEED}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-4">
            <div className="text-black font-semibold">
              <div className="mt-7 mb-4">
                <label>{POSITION}</label>
                <Input
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder={EG_DEVELOPER}
                  required
                />
              </div>

              <div className="mb-4">
                <label>{JOB_DESCRIPTION_FOR_NEW_INTERVIEW}</label>
                <Textarea
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. React.js, Next.js, MySQL"
                  required
                />
              </div>

              <div className="mb-4">
                <label>{YEAR_OF_YOUR_EXPERIENCE}</label>
                <Input
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="e.g. 2"
                  type="number"
                  required
                />
              </div>
            </div>

            <div className="flex gap-4 justify-end">
              <Button
                type="button"
                className="w-20"
                variant="ghost"
                onClick={() => setOpen(false)}
              >
                {CANCEL}
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="w-24"
                variant="default"
              >
                {loading ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;
