"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FieldLabel, Screen, TopBar } from "@/components/design/shell";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Learner = { id: string; display_name: string | null };

export default function ClassDetailPage() {
  return (
    <AccountGate role="teacher">
      {() => <ClassDetail />}
    </AccountGate>
  );
}

function ClassDetail() {
  const params = useParams<{ classId: string }>();
  const [learners, setLearners] = useState<Learner[] | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    return apiFetch<{ data: Learner[] }>(`/api/v1/teacher/classes/${params.classId}/learners`)
      .then((response) => setLearners(response.data))
      .catch(() => setError("Learners could not be loaded."));
  }

  useEffect(() => {
    apiFetch<{ data: Learner[] }>(`/api/v1/teacher/classes/${params.classId}/learners`)
      .then((response) => setLearners(response.data))
      .catch(() => setError("Learners could not be loaded."));
  }, [params.classId]);

  async function enrol() {
    setError(null);
    try {
      await apiFetch(`/api/v1/teacher/classes/${params.classId}/learners`, {
        method: "POST",
        body: JSON.stringify({ learner_email: email }),
      });
      setEmail("");
      await load();
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "That learner could not be added.");
    }
  }

  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Learners" backHref="/teacher/classes" />
      <div className="rounded-[24px] bg-white p-4">
        <FieldLabel>Add learner</FieldLabel>
        <TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Learner email" />
        <Button className="mt-3" fullWidth disabled={email.trim() === ""} onClick={() => void enrol()}>Add learner</Button>
      </div>
      {error ? <div className="mt-3"><ErrorState title="Class" message={error} /></div> : null}
      {!learners ? <Spinner label="Loading learners…" /> : null}
      {learners && learners.length === 0 ? <EmptyState title="No learners yet">Add a learner with their account email.</EmptyState> : null}
      <ul className="mt-4 space-y-3">
        {learners?.map((learner) => (
          <li key={learner.id}>
            <Link href={`/teacher/classes/${params.classId}/learners/${learner.id}`} className="flex min-h-16 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">
              {learner.display_name ?? "Learner"}<span>›</span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
