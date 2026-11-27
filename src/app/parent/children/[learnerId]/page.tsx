"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, SoftCard, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicMark } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";

type Row = { topic_id: string; title: string; sessions_completed: number; questions_answered: number; questions_correct: number };
type Child = { learner_id: string; display_name: string | null; status: string };

export default function ChildProgressPage() {
  return (
    <AccountGate role="parent">
      {() => <ChildProgress />}
    </AccountGate>
  );
}

function ChildProgress() {
  const params = useParams<{ learnerId: string }>();
  const [name, setName] = useState("Learner");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [tab, setTab] = useState<"overview" | "topics" | "history">("overview");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ data: Child[] }>("/api/v1/parent/children"),
      apiFetch<{ data: Row[] }>(`/api/v1/parent/children/${params.learnerId}/progress`),
    ])
      .then(([children, progress]) => {
        if (!active) return;
        const child = children.data.find((item) => item.learner_id === params.learnerId);
        setName(child?.display_name ?? "Learner");
        setRows(progress.data);
      })
      .catch(() => {
        if (active) setError("This child's progress is available after the link is accepted.");
      });
    return () => {
      active = false;
    };
  }, [params.learnerId]);

  if (error) return <Screen><ErrorState title="Child progress" message={error} /></Screen>;
  if (!rows) return <Screen><Spinner label="Loading progress…" /></Screen>;

  const answered = rows.reduce((sum, row) => sum + row.questions_answered, 0);
  const correct = rows.reduce((sum, row) => sum + row.questions_correct, 0);
  const overall = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const practised = rows.filter((row) => row.sessions_completed > 0).length;

  return (
    <Screen>
      <TopBar title="Child Progress" backHref="/parent" />
      <SoftCard className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-soft font-extrabold text-purple">{name.slice(0, 1)}</span>
        <div>
          <p className="font-extrabold">{name}</p>
          <p className="text-sm font-bold text-navy/60">Mathematics</p>
        </div>
      </SoftCard>
      <div className="mt-4 grid grid-cols-3 rounded-full bg-white p-1 text-center text-sm font-extrabold">
        {(["overview", "topics", "history"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setTab(item)} className={`min-h-10 rounded-full capitalize ${tab === item ? "bg-purple text-white" : "text-navy/60"}`}>{item}</button>
        ))}
      </div>
      {tab === "overview" ? (
        <div className="mt-4 text-center">
          <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-mint">
            <div>
              <p className="text-3xl font-extrabold text-purple">{overall}%</p>
              <p className="text-xs font-extrabold">Accuracy</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm font-extrabold">
            <div className="rounded-2xl bg-white py-3"><p>{practised}</p>Practised</div>
            <div className="rounded-2xl bg-white py-3"><p>{rows.length - practised}</p>Not started</div>
            <div className="rounded-2xl bg-white py-3"><p>{answered}</p>Answered</div>
          </div>
        </div>
      ) : null}
      {tab === "history" ? (
        <p className="mt-4 text-sm font-bold text-navy/70">Session dates are on the activity screen.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.length === 0 ? <EmptyState title="No progress yet">Practice sessions will fill these topic bars.</EmptyState> : null}
          {rows.map((row) => {
            const percent = row.questions_answered === 0 ? 0 : Math.round((row.questions_correct / row.questions_answered) * 100);
            return (
              <li key={row.topic_id} className="rounded-[22px] bg-white px-4 py-3">
                <div className="flex items-center gap-2 font-extrabold">
                  <span className="text-purple">{topicMark(row.title)}</span>
                  <span className="flex-1">{row.title}</span>
                  <span>{percent}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-purple-soft">
                  <div className="h-full rounded-full bg-mint" style={{ width: `${percent}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link href={`/parent/children/${params.learnerId}/activity`} className="rounded-full bg-white py-3 text-center font-extrabold text-purple ring-1 ring-line">Activity</Link>
        <Link href={`/parent/children/${params.learnerId}/recommendations`} className="rounded-full bg-purple py-3 text-center font-extrabold text-white">Recommendations</Link>
      </div>
    </Screen>
  );
}
