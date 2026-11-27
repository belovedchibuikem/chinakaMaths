"use client";

import { useState } from "react";
import { PhoneFrame } from "@/components/layout/phone-frame";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getHealth } from "@/lib/api/health";
import { ApiRequestError } from "@/lib/api/types";

export default function HealthPage() {
  const [message, setMessage] = useState("The learning server has not been checked yet.");
  const [tone, setTone] = useState<"info" | "success" | "error">("info");

  async function check() {
    setTone("info");
    setMessage("Checking the learning server…");

    try {
      const health = await getHealth();
      setTone(health.status === "ok" ? "success" : "error");
      setMessage(
        `${health.service} ${health.version} is ${health.status}. Database is ${health.database}.`,
      );
    } catch (error) {
      setTone("error");
      setMessage(error instanceof ApiRequestError ? error.message : "The check could not be finished.");
    }
  }

  return (
    <PhoneFrame>
      <h1 className="text-3xl font-extrabold">Learning server</h1>
      <p className="mt-2 font-semibold text-navy/70">
        This check uses the Laravel health endpoint. It does not show learner records.
      </p>
      <div className="mt-6">
        <Alert tone={tone} title="Status">
          {message}
        </Alert>
      </div>
      <div className="mt-6">
        <Button onClick={check}>Check again</Button>
      </div>
    </PhoneFrame>
  );
}
