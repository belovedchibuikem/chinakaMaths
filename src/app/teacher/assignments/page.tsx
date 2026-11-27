"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Assignment = { id: string; title: string; due_at: string | null };

export default function AssignmentsPage() {
  return (
    <AccountGate role="teacher">
      {() => <Assignments />}
    </AccountGate>
  );
}

function Assignments() {
  const [rows, setRows] = useState<Assignment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: Assignment[] }>("/api/v1/teacher/assignments")
      .then((response) => setRows(response.data))
      .catch(() => setError("Assignments could not be loaded."));
  }, []);

  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Assignments" backHref="/teacher" />
      <Link href="/teacher/assignments/new" className="mb-4 flex min-h-12 items-center justify-center rounded-full bg-purple font-extrabold text-white">Assign practice</Link>
      {error ? <ErrorState title="Assignments" message={error} /> : null}
      {!rows && !error ? <Spinner label="Loading assignments…" /> : null}
      {rows && rows.length === 0 ? <EmptyState title="No assignments">Assign a published topic to a class.</EmptyState> : null}
      <ul className="space-y-3">
        {rows?.map((row) => (
          <li key={row.id}>
            <Link href={`/teacher/assignments/${row.id}`} className="block rounded-[22px] bg-white px-4 py-4">
              <span className="block font-extrabold text-purple">{row.title}</span>
              <span className="text-sm font-bold text-navy/55">{row.due_at ? new Date(row.due_at).toLocaleDateString() : "No due date"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
