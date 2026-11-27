"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Result = { learner_id: string; display_name: string | null; questions_answered: number; questions_correct: number; sessions_completed: number };

export default function AssignmentResultsPage() {
  return (
    <AccountGate role="teacher">
      {() => <Results />}
    </AccountGate>
  );
}

function Results() {
  const params = useParams<{ assignmentId: string }>();
  const [title, setTitle] = useState("Assignment");
  const [rows, setRows] = useState<Result[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ title: string }>(`/api/v1/teacher/assignments/${params.assignmentId}`),
      apiFetch<{ data: Result[] }>(`/api/v1/teacher/assignments/${params.assignmentId}/results`),
    ])
      .then(([assignment, results]) => {
        setTitle(assignment.title);
        setRows(results.data);
      })
      .catch(() => setError("Results could not be loaded."));
  }, [params.assignmentId]);

  if (error) return <Screen><ErrorState title="Results" message={error} /></Screen>;
  if (!rows) return <Screen><Spinner label="Loading results…" /></Screen>;

  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Assignment Results" backHref="/teacher/assignments" />
      <p className="mb-4 text-center font-extrabold text-purple">{title}</p>
      {rows.length === 0 ? <EmptyState title="No learners">Enrol learners in this class to see results.</EmptyState> : null}
      <ul className="space-y-3">
        {rows.map((row) => {
          const percent = row.questions_answered === 0 ? 0 : Math.round((row.questions_correct / row.questions_answered) * 100);
          return (
            <li key={row.learner_id} className="rounded-[22px] bg-white px-4 py-3">
              <div className="flex justify-between font-extrabold"><span>{row.display_name ?? "Learner"}</span><span>{percent}%</span></div>
              <p className="text-xs font-bold text-navy/55">{row.sessions_completed} sessions · {row.questions_correct}/{row.questions_answered} correct</p>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
