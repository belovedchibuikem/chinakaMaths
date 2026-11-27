"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Row = { topic_id: string; title: string; questions_answered: number; questions_correct: number; sessions_completed: number };

export default function LearnerPerformancePage() {
  return (
    <AccountGate role="teacher">
      {() => <Performance />}
    </AccountGate>
  );
}

function Performance() {
  const params = useParams<{ classId: string; learnerId: string }>();
  const [name, setName] = useState("Learner");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ display_name: string | null; data: Row[] }>(`/api/v1/teacher/classes/${params.classId}/learners/${params.learnerId}/progress`)
      .then((response) => {
        setName(response.display_name ?? "Learner");
        setRows(response.data);
      })
      .catch(() => setError("This learner's progress is only available inside your class."));
  }, [params.classId, params.learnerId]);

  if (error) return <Screen><ErrorState title="Learner performance" message={error} /></Screen>;
  if (!rows) return <Screen><Spinner label="Loading performance…" /></Screen>;

  const answered = rows.reduce((sum, row) => sum + row.questions_answered, 0);
  const correct = rows.reduce((sum, row) => sum + row.questions_correct, 0);
  const accuracy = answered === 0 ? 0 : Math.round((correct / answered) * 100);

  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Learner Performance" backHref={`/teacher/classes/${params.classId}`} />
      <p className="text-center font-extrabold text-purple">{name}</p>
      <div className="mx-auto mt-4 flex h-32 w-32 items-center justify-center rounded-full border-[10px] border-mint">
        <span className="text-3xl font-extrabold text-purple">{accuracy}%</span>
      </div>
      {rows.length === 0 ? <EmptyState title="No practice yet">Topic bars appear after this learner finishes practice.</EmptyState> : null}
      <ul className="mt-4 space-y-3">
        {rows.map((row) => {
          const percent = row.questions_answered === 0 ? 0 : Math.round((row.questions_correct / row.questions_answered) * 100);
          return (
            <li key={row.topic_id} className="rounded-[22px] bg-white px-4 py-3">
              <div className="flex justify-between font-extrabold"><span>{row.title}</span><span>{percent}%</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-purple-soft"><div className="h-full bg-mint" style={{ width: `${percent}%` }} /></div>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
