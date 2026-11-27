"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Child = { learner_id: string; display_name: string | null; status: string };

export default function ReportsPage() {
  return (
    <AccountGate role="parent">
      {() => <Reports />}
    </AccountGate>
  );
}

function Reports() {
  const [children, setChildren] = useState<Child[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: Child[] }>("/api/v1/parent/children")
      .then((response) => setChildren(response.data))
      .catch(() => setError("Reports could not be loaded."));
  }, []);

  return (
    <Screen>
      <TopBar title="Reports" />
      {error ? <ErrorState title="Reports" message={error} /> : null}
      {!children && !error ? <Spinner label="Loading reports…" /> : null}
      {children && children.length === 0 ? <EmptyState title="No reports yet">Link a learner to see progress and activity.</EmptyState> : null}
      <ul className="space-y-3">
        {children?.map((child) => (
          <li key={child.learner_id} className="rounded-[24px] bg-white p-4">
            <p className="font-extrabold text-purple">{child.display_name ?? "Learner"}</p>
            <p className="text-sm font-bold capitalize text-navy/60">{child.status.replaceAll("_", " ")}</p>
            {child.status === "verified" ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href={`/parent/children/${child.learner_id}`} className="rounded-full bg-purple-soft py-2 text-center text-sm font-extrabold text-purple">Progress</Link>
                <Link href={`/parent/children/${child.learner_id}/activity`} className="rounded-full bg-purple py-2 text-center text-sm font-extrabold text-white">Activity</Link>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </Screen>
  );
}
