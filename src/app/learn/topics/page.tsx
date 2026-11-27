"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicMark, topicTint } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";

type Topic = { id: string; title: string; summary: string | null; skill: string | null };
type Progress = { topic_id: string; questions_answered: number; questions_correct: number };

const invitations: Record<string, string> = {
  add: "Count on, then say the total.",
  sub: "Count back and see what is left.",
  mult: "Make equal groups and add them.",
  div: "Share into equal groups.",
  shar: "Share into equal groups.",
  compare: "Look at both numbers and choose the greater one.",
  place: "Count the groups of ten.",
  pattern: "Find the jump, then take one more step.",
  frac: "Share the whole into equal parts.",
  missing: "Find the number that is hiding.",
};

export default function TopicsPage() {
  return (
    <AccountGate role="learner">
      {() => <Topics />}
    </AccountGate>
  );
}

function Topics() {
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [level, setLevel] = useState("Primary");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const profile = await apiFetch<{ class_level_id: string | null }>("/api/v1/learner/profile");
        const levels = await apiFetch<{ data: { id: string; name: string }[] }>("/api/v1/classes/available");
        const chosen = levels.data.find((item) => item.id === profile.class_level_id) ?? levels.data[0];
        if (!chosen) {
          if (active) setTopics([]);
          return;
        }
        const subjects = await apiFetch<{ data: { id: string; name: string }[] }>(`/api/v1/classes/${chosen.id}/subjects`);
        const subject = subjects.data[0];
        const curricula = subject
          ? await apiFetch<{ data: { id: string }[] }>(`/api/v1/subjects/${subject.id}/curriculum?class_id=${chosen.id}`)
          : { data: [] };
        const list = curricula.data[0]
          ? await apiFetch<{ data: Topic[] }>(`/api/v1/curricula/${curricula.data[0].id}/topics`)
          : { data: [] };
        const rows = await apiFetch<{ data: Progress[] }>("/api/v1/learner/progress").catch(() => ({ data: [] as Progress[] }));
        if (!active) return;
        setLevel(chosen.name);
        setTopics(list.data);
        setProgress(rows.data);
      } catch {
        if (active) setError("Topics could not be loaded.");
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Screen>
      <TopBar title="Mathematics Topics" backHref="/learn" />
      <p className="-mt-2 text-center text-sm font-extrabold text-purple">{level}</p>
      <p className="mx-auto mb-4 mt-2 max-w-xl text-center text-sm font-bold leading-snug text-navy/60">
        Choose one topic. Read the example, then try the questions. You can come back to any topic.
      </p>
      {error ? <ErrorState title="Topics" message={error} /> : null}
      {!topics && !error ? <Spinner label="Loading topics…" /> : null}
      {topics && topics.length === 0 ? <EmptyState title="No topics yet">A published curriculum will appear here.</EmptyState> : null}
      <ul className="grid gap-3 md:grid-cols-2">
        {topics?.map((topic, index) => {
          const row = progress.find((item) => item.topic_id === topic.id);
          const answered = row?.questions_answered ?? 0;
          const correct = row?.questions_correct ?? 0;
          const percent = answered === 0 ? 0 : Math.round((correct / answered) * 100);
          return (
            <li key={topic.id}>
              <Link href={`/learn/topics/${topic.id}`} className={`flex min-h-[92px] items-center gap-3 rounded-[24px] px-4 py-3 shadow-[0_8px_20px_rgba(106,56,224,0.05)] ${topicTint(topic.skill, topic.title)}`}>
                <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/80 text-[#3A2E86]">
                  <span className="text-[11px] font-extrabold leading-none text-navy/45">{index + 1}</span>
                  <span className="text-[22px] font-extrabold leading-none">{topicMark(topic.title, topic.skill)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-extrabold text-navy">{topic.title}</span>
                  <span className="mt-0.5 block text-[13px] font-bold leading-snug text-navy/75">{invite(topic.skill, topic.summary)}</span>
                  {topic.summary ? <span className="mt-0.5 block text-[12px] font-bold text-navy/50">{topic.summary}</span> : null}
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/80">
                    <span className="block h-full rounded-full bg-[#2FCE86]" style={{ width: `${percent}%` }} />
                  </span>
                  <span className="mt-1 block text-[11px] font-extrabold text-navy/55">
                    {answered === 0 ? "Ready to start" : `${correct} of ${answered} correct`}
                  </span>
                </span>
                <span aria-hidden className="text-2xl font-bold text-navy/35">›</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}

function invite(skill: string | null, summary: string | null): string {
  const key = (skill ?? "").toLowerCase();
  const match = Object.keys(invitations).find((part) => key.includes(part));
  if (match) return invitations[match];
  return summary ?? "Open this topic and try a few questions.";
}
