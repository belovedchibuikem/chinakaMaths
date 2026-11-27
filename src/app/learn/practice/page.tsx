"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicMark, topicTint } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Topic = { id: string; title: string; skill: string | null; summary?: string | null; difficulty?: string };
type Daily = { class_name: string | null; topics: Topic[] };

export default function PracticeIndexPage() {
  return (
    <AccountGate role="learner">
      {() => <PracticeIndex />}
    </AccountGate>
  );
}

function PracticeIndex() {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [daily, setDaily] = useState<Daily | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const profile = await apiFetch<{ class_level_id: string | null }>("/api/v1/learner/profile");
        const levels = await apiFetch<{ data: { id: string }[] }>("/api/v1/classes/available");
        const level = levels.data.find((item) => item.id === profile.class_level_id) ?? levels.data[0];
        const subjects = level ? await apiFetch<{ data: { id: string }[] }>(`/api/v1/classes/${level.id}/subjects`) : { data: [] };
        const curricula = subjects.data[0] && level
          ? await apiFetch<{ data: { id: string }[] }>(`/api/v1/subjects/${subjects.data[0].id}/curriculum?class_id=${level.id}`)
          : { data: [] };
        const list = curricula.data[0]
          ? await apiFetch<{ data: Topic[] }>(`/api/v1/curricula/${curricula.data[0].id}/topics`)
          : { data: [] };
        const plan = await apiFetch<Daily>("/api/v1/practice/daily");
        if (active) {
          setTopics(list.data);
          setDaily(plan);
        }
      } catch {
        if (active) setError("Practice topics could not be loaded.");
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function startDaily() {
    setBusy("daily");
    setError(null);
    try {
      const generation = await apiFetch<{ session_id: string | null; status: string }>("/api/v1/practice/daily", {
        method: "POST",
        body: JSON.stringify({ count: 10, idempotency_key: crypto.randomUUID() }),
      });
      if (!generation.session_id) {
        setError("Today's practice is not ready yet.");
        setBusy(null);
        return;
      }
      await apiFetch(`/api/v1/practice/sessions/${generation.session_id}/start`, { method: "POST" });
      router.push(`/learn/practice/${generation.session_id}`);
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "Today's practice could not be started.");
      setBusy(null);
    }
  }

  async function start(topicId: string) {
    setBusy(topicId);
    setError(null);
    try {
      const generation = await apiFetch<{ session_id: string | null; status: string }>("/api/v1/practice/generations", {
        method: "POST",
        body: JSON.stringify({ topic_id: topicId, difficulty: "easy", count: 10, idempotency_key: crypto.randomUUID() }),
      });
      if (!generation.session_id) {
        setError("A checked practice set is not ready yet.");
        setBusy(null);
        return;
      }
      await apiFetch(`/api/v1/practice/sessions/${generation.session_id}/start`, { method: "POST" });
      router.push(`/learn/practice/${generation.session_id}`);
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "Practice could not be started.");
      setBusy(null);
    }
  }

  const plan = daily?.topics ?? [];
  const levels = new Map(plan.map((topic) => [topic.id, topic.difficulty]));

  return (
    <Screen>
      <TopBar title="Daily Learning" backHref="/learn" />
      <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_10px_30px_rgba(106,56,224,0.08)]">
        <div className="bg-purple px-5 py-5 text-white sm:px-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/80">Today&apos;s set</p>
          <h2 className="mt-1 text-2xl font-extrabold">{daily?.class_name ?? "Your class"}</h2>
          <p className="mt-2 max-w-2xl text-sm font-bold leading-snug text-white/85">
            Ten checked questions from every topic in this class. A topic moves from Starting to Growing, then Challenge, only after you answer it well. The numbers stay inside that topic.
          </p>
        </div>
        {plan.length > 0 ? (
          <ol className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
            {plan.map((topic, index) => (
              <li key={topic.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${topicTint(topic.skill, topic.title)}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-purple">{index + 1}</span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-lg font-extrabold text-purple">{topicMark(topic.title, topic.skill)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-extrabold text-navy">{topic.title}</span>
                  <span className="block truncate text-xs font-bold text-navy/60">{topic.summary || "From this class curriculum"}</span>
                </span>
                <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold text-purple">{levelLabel(topic.difficulty)}</span>
              </li>
            ))}
          </ol>
        ) : null}
        <div className="px-4 pb-5 sm:px-5">
          <button
            type="button"
            disabled={busy !== null || plan.length === 0}
            onClick={() => void startDaily()}
            className="flex min-h-12 w-full items-center justify-center rounded-full bg-purple font-extrabold text-white disabled:opacity-60"
          >
            {busy === "daily" ? "Preparing…" : "Start today's practice"}
          </button>
        </div>
      </section>
      <h2 className="mb-2 mt-6 text-sm font-extrabold text-navy">Or practise one topic</h2>
      {error ? <ErrorState title="Practice" message={error} /> : null}
      {!topics && !error ? <Spinner label="Loading practice…" /> : null}
      {topics && topics.length === 0 ? <EmptyState title="No practice yet">Published topics will appear here.</EmptyState> : null}
      <ul className="grid gap-3 md:grid-cols-2">
        {topics?.map((topic) => (
          <li key={topic.id}>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void start(topic.id)}
              className={`flex min-h-16 w-full items-center gap-3 rounded-[22px] px-4 text-left ${topicTint(topic.skill, topic.title)}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 font-extrabold text-purple">{topicMark(topic.title, topic.skill)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-extrabold">{topic.title}</span>
                <span className="block text-xs font-bold text-navy/55">{levelLabel(levels.get(topic.id))}</span>
              </span>
              <span className="text-sm font-extrabold text-purple">{busy === topic.id ? "Preparing…" : "Start"}</span>
            </button>
          </li>
        ))}
      </ul>
      <Link href="/learn/topics" className="mt-6 text-center text-sm font-extrabold text-purple">
        Browse every topic
      </Link>
    </Screen>
  );
}

function levelLabel(level?: string): string {
  if (level === "hard") return "Challenge";
  if (level === "medium") return "Growing";
  return "Starting";
}
