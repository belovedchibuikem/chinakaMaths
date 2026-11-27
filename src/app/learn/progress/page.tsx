"use client";

import { useEffect, useState } from "react";
import { Chinedu } from "@/components/brand/cast";
import { Screen, SoftCard, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicMark } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";

type Row = { topic_id: string; title: string; sessions_completed: number; questions_answered: number; questions_correct: number };
type History = { topic_id: string; title: string; completed_at: string };
type Profile = { display_name: string; nickname: string | null; class_level_id: string | null };

export default function ProgressPage() {
  return (
    <AccountGate role="learner">
      {() => <Progress />}
    </AccountGate>
  );
}

function Progress() {
  const [tab, setTab] = useState<"overview" | "topics" | "history">("overview");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [history, setHistory] = useState<History[]>([]);
  const [levelName, setLevelName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<Profile>("/api/v1/learner/profile"),
      apiFetch<{ data: Row[] }>("/api/v1/learner/progress"),
      apiFetch<{ data: History[] }>("/api/v1/learner/history"),
      apiFetch<{ data: { id: string; name: string }[] }>("/api/v1/classes/available"),
    ])
      .then(([nextProfile, progress, nextHistory, levels]) => {
        if (!active) return;
        setProfile(nextProfile);
        setRows(progress.data);
        setHistory(nextHistory.data);
        setLevelName(levels.data.find((level) => level.id === nextProfile.class_level_id)?.name ?? "");
      })
      .catch(() => {
        if (active) setError("Progress could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <Screen><ErrorState title="Progress" message={error} /></Screen>;
  if (!rows || !profile) return <Screen><Spinner label="Loading progress…" /></Screen>;

  const answered = rows.reduce((sum, row) => sum + row.questions_answered, 0);
  const correct = rows.reduce((sum, row) => sum + row.questions_correct, 0);
  const overall = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const finished = new Set(history.map((item) => item.topic_id));
  const completed = finished.size;
  const inProgress = rows.filter((row) => row.questions_answered > 0 && !finished.has(row.topic_id)).length;

  return (
    <Screen>
      <TopBar title="My Progress" backHref="/learn" />
      <div className="mb-4 grid grid-cols-3 rounded-full bg-white p-1 text-center text-sm font-extrabold">
        {(["overview", "topics", "history"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setTab(item)} className={`min-h-10 rounded-full capitalize ${tab === item ? "bg-purple text-white" : "text-navy/60"}`}>
            {item}
          </button>
        ))}
      </div>
      {tab === "overview" ? (
        <>
          <SoftCard className="flex items-center gap-3">
            <span className="overflow-hidden rounded-full bg-[#F6C453]">
              <Chinedu className="h-14 w-14" />
            </span>
            <div>
              <p className="font-extrabold">{profile.nickname || profile.display_name}</p>
              <p className="text-sm font-bold text-navy/60">{levelName ? `${levelName} • Mathematics` : "Mathematics"}</p>
            </div>
          </SoftCard>
          <SoftCard className="mt-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">Overall Progress</h2>
              <span className="text-2xl font-extrabold text-purple">{overall}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-purple-soft">
              <div className="h-full rounded-full bg-mint" style={{ width: `${overall}%` }} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm font-extrabold">
              <div className="rounded-2xl bg-purple-soft py-3"><p className="text-lg">{rows.length}</p>Topics</div>
              <div className="rounded-2xl bg-[#DFF8D8] py-3"><p className="text-lg">{completed}</p>Completed</div>
              <div className="rounded-2xl bg-[#FFF3C4] py-3"><p className="text-lg">{inProgress}</p>In Progress</div>
            </div>
          </SoftCard>
        </>
      ) : null}
      {tab !== "history" ? (
        <ul className="mt-4 space-y-3">
          {rows.length === 0 ? <EmptyState title="No topic progress yet">Finish a practice session and it will show here.</EmptyState> : null}
          {rows.map((row) => {
            const percent = row.questions_answered === 0 ? 0 : Math.round((row.questions_correct / row.questions_answered) * 100);
            return (
              <li key={row.topic_id} className="rounded-[22px] bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-purple">{topicMark(row.title, null)}</span>
                  <span className="flex-1 font-extrabold">{row.title}</span>
                  <span className="text-sm font-extrabold text-purple">{percent}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-purple-soft">
                  <div className="h-full rounded-full bg-mint" style={{ width: `${percent}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="mt-4 space-y-3">
          {history.length === 0 ? <EmptyState title="No finished topics yet">Completed topics appear in this list.</EmptyState> : null}
          {history.map((item) => (
            <li key={`${item.topic_id}-${item.completed_at}`} className="rounded-[22px] bg-white px-4 py-3">
              <p className="font-extrabold">{item.title}</p>
              <p className="text-sm font-bold text-navy/60">{new Date(item.completed_at).toLocaleDateString()}</p>
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}
