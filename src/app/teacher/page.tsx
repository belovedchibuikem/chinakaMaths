"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Screen, SoftCard } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import type { Account } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";

type SchoolClass = { id: string; name: string; is_active: boolean };
type Assignment = { id: string; title: string; class_id: string };

export default function TeacherHomePage() {
  return (
    <AccountGate role="teacher">
      {(account) => <Dashboard account={account} />}
    </AccountGate>
  );
}

function Dashboard({ account }: { account: Account }) {
  const [classes, setClasses] = useState<SchoolClass[] | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: SchoolClass[] }>("/api/v1/teacher/classes"),
      apiFetch<{ data: Assignment[] }>("/api/v1/teacher/assignments"),
    ])
      .then(([classResponse, assignmentResponse]) => {
        setClasses(classResponse.data);
        setAssignments(assignmentResponse.data);
      })
      .catch(() => setError("Your teacher home could not be loaded."));
  }, []);

  if (error) return <Screen><ErrorState title="Teacher home" message={error} /></Screen>;
  if (!classes) return <Screen><Spinner label="Loading your classes…" /></Screen>;

  return (
    <Screen className="bg-[#F7F4FF]">
      <p className="text-sm font-bold text-navy/55">Teacher</p>
      <h1 className="text-2xl font-extrabold text-purple">Hello, {account.name}</h1>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <SoftCard><p className="text-2xl font-extrabold text-purple">{classes.length}</p><p className="text-sm font-bold">Classes</p></SoftCard>
        <SoftCard><p className="text-2xl font-extrabold text-purple">{assignments.length}</p><p className="text-sm font-bold">Assignments</p></SoftCard>
      </div>
      <h2 className="mb-2 mt-5 font-extrabold text-purple">My classes</h2>
      {classes.length === 0 ? <EmptyState title="No class yet">Create a class after your account is approved.</EmptyState> : null}
      <ul className="space-y-3">
        {classes.map((schoolClass) => (
          <li key={schoolClass.id}>
            <Link href={`/teacher/classes/${schoolClass.id}`} className="flex min-h-16 items-center justify-between rounded-[22px] bg-white px-4">
              <span>
                <span className="block font-extrabold">{schoolClass.name}</span>
                <span className="text-xs font-bold text-mint">{schoolClass.is_active ? "Active" : "Inactive"}</span>
              </span>
              <span>›</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/teacher/assignments/new" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-purple font-extrabold text-white">Assign practice</Link>
    </Screen>
  );
}
