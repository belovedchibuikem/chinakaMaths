"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FieldLabel, Screen, TopBar } from "@/components/design/shell";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type SchoolClass = { id: string; name: string; is_active: boolean };
type Level = { id: string; name: string };

export default function TeacherClassesPage() {
  return (
    <AccountGate role="teacher">
      {() => <Classes />}
    </AccountGate>
  );
}

function Classes() {
  const [classes, setClasses] = useState<SchoolClass[] | null>(null);
  const [levels, setLevels] = useState<Level[]>([]);
  const [name, setName] = useState("");
  const [levelId, setLevelId] = useState("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    return apiFetch<{ data: SchoolClass[] }>("/api/v1/teacher/classes")
      .then((response) => setClasses(response.data))
      .catch(() => setError("Classes could not be loaded."));
  }

  useEffect(() => {
    void load();
    apiFetch<{ data: Level[] }>("/api/v1/classes/available").then((response) => setLevels(response.data)).catch(() => undefined);
  }, []);

  async function createClass() {
    setError(null);
    try {
      await apiFetch("/api/v1/teacher/classes", {
        method: "POST",
        body: JSON.stringify({ name, class_level_id: levelId || null }),
      });
      setName("");
      await load();
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The class could not be created.");
    }
  }

  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Class Management" backHref="/teacher" />
      <div className="rounded-[24px] bg-white p-4">
        <FieldLabel>New class</FieldLabel>
        <TextInput value={name} onChange={(event) => setName(event.target.value)} placeholder="Primary 3A" />
        <select className="mt-3 min-h-12 w-full rounded-2xl border border-line bg-white px-3 font-bold" value={levelId} onChange={(event) => setLevelId(event.target.value)}>
          <option value="">Class level (optional)</option>
          {levels.map((level) => <option key={level.id} value={level.id}>{level.name}</option>)}
        </select>
        <Button className="mt-3" fullWidth disabled={name.trim() === ""} onClick={() => void createClass()}>Create class</Button>
      </div>
      {error ? <div className="mt-3"><ErrorState title="Classes" message={error} /></div> : null}
      {!classes ? <Spinner label="Loading classes…" /> : null}
      {classes && classes.length === 0 ? <EmptyState title="No classes">Create the first class for your learners.</EmptyState> : null}
      <ul className="mt-4 space-y-3">
        {classes?.map((schoolClass) => (
          <li key={schoolClass.id}>
            <Link href={`/teacher/classes/${schoolClass.id}`} className="flex min-h-16 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">
              {schoolClass.name}<span>›</span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
