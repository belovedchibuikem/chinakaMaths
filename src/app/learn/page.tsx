"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Chinedu } from "@/components/brand/cast";
import { Owl } from "@/components/brand/owl";
import { Screen } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Profile = { display_name: string; nickname: string | null; class_level_id: string | null };
type ProgressRow = { topic_id: string; title: string; questions_answered: number; questions_correct: number; sessions_completed: number };
type Topic = { id: string; title: string; skill: string | null };
type Level = { id: string; name: string };
type Subject = { id: string; name: string };

function savedPackCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem("chinka-offline-packs");
    const parsed = raw ? (JSON.parse(raw) as unknown[]) : [];
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export default function LearnHomePage() {
  return (
    <AccountGate role="learner">
      {() => <Home />}
    </AccountGate>
  );
}

function Home() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [levelName, setLevelName] = useState("Primary");
  const [subjectName, setSubjectName] = useState("Mathematics");
  const [topic, setTopic] = useState<Topic | null>(null);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const downloads = useSyncExternalStore(
    () => () => undefined,
    savedPackCount,
    () => 0,
  );

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const nextProfile = await apiFetch<Profile>("/api/v1/learner/profile");
        const levels = await apiFetch<{ data: Level[] }>("/api/v1/classes/available");
        const level = levels.data.find((item) => item.id === nextProfile.class_level_id) ?? levels.data[0];
        const subjects = level
          ? await apiFetch<{ data: Subject[] }>(`/api/v1/classes/${level.id}/subjects`)
          : { data: [] };
        const subject = subjects.data[0];
        const curricula = subject && level
          ? await apiFetch<{ data: { id: string }[] }>(`/api/v1/subjects/${subject.id}/curriculum?class_id=${level.id}`)
          : { data: [] };
        const topics = curricula.data[0]
          ? await apiFetch<{ data: Topic[] }>(`/api/v1/curricula/${curricula.data[0].id}/topics`)
          : { data: [] };
        const rows = await apiFetch<{ data: ProgressRow[] }>("/api/v1/learner/progress");
        if (!active) return;
        const nextTopic = topics.data.find((item) => `${item.skill ?? ""} ${item.title}`.toLowerCase().includes("mult")) ?? topics.data[0] ?? null;
        setProfile(nextProfile);
        setLevelName(level?.name ?? "Primary");
        setSubjectName(subject?.name ?? "Mathematics");
        setTopic(nextTopic);
        setProgress(rows.data);
      } catch {
        if (active) setError("Your learning home could not be loaded.");
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <Screen>
        <ErrorState title="Home" message={error} />
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen>
        <Spinner label="Loading your home…" />
      </Screen>
    );
  }

  const answered = progress.reduce((sum, row) => sum + row.questions_answered, 0);
  const correct = progress.reduce((sum, row) => sum + row.questions_correct, 0);
  const journey = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const greeting = profile.nickname || profile.display_name;

  return (
    <Screen className="bg-[#F7F4FF] px-4 pt-5">
      <header className="flex items-center gap-3">
        <span className="overflow-hidden rounded-full bg-[#F6C453] ring-2 ring-white">
          <Chinedu className="h-12 w-12" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-extrabold text-navy">Hi, {greeting}! 👋</p>
          <p className="text-[13px] font-bold text-navy/55">
            {levelName} • {subjectName}
          </p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-purple shadow-[0_6px_16px_rgba(106,56,224,0.12)]" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
        </span>
      </header>

      <section className="relative mt-4 overflow-hidden rounded-[28px] bg-gradient-to-b from-[#BEE8FF] via-[#D9F3C8] to-[#8ED56A] px-3 pb-4 pt-3 shadow-[0_12px_28px_rgba(106,56,224,0.1)]">
        <div className="flex items-center gap-1">
          <Owl className="h-20 w-20 shrink-0 sm:h-[108px] sm:w-[108px]" />
          <p className="min-w-0 rounded-[22px] bg-white/95 px-3 py-3 text-sm font-extrabold leading-tight text-[#3A2E86] shadow-sm sm:text-[15px]">
            Ready to learn Maths today?
          </p>
        </div>
        <Link
          href={topic ? `/learn/topics/${topic.id}` : "/learn/topics"}
          className="mt-2 flex min-h-[68px] items-center gap-3 rounded-full bg-[#FFC043] px-3 text-navy shadow-[0_8px_18px_rgba(255,168,40,0.35)]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FF7A1A] text-white">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor"><path d="M8 6.5v11l10-5.5z" /></svg>
          </span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block text-[16px] font-extrabold leading-tight">Continue Learning</span>
            <span className="block truncate text-[13px] font-bold text-navy/70">{topic?.title ?? "Choose a topic"}</span>
          </span>
          <span className="pr-1 text-2xl font-extrabold" aria-hidden>›</span>
        </Link>
      </section>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <ActionTile href="/learn/practice" tint="bg-[#FFF4D2]" mark="🏆" label="Daily Learning" />
        <ActionTile href="/learn/progress" tint="bg-[#FFF4D2]" mark="★" label="My Progress" />
        <ActionTile href="/learn/achievements" tint="bg-[#E7DEFF]" mark="🏅" label="Achievements" />
      </div>

      <section className="mt-4 rounded-[26px] bg-white px-4 py-4 shadow-[0_10px_24px_rgba(106,56,224,0.06)]">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden>🚩</span>
          <h2 className="flex-1 text-[15px] font-extrabold">My Learning Journey</h2>
          <span className="text-[15px] font-extrabold text-mint">{journey}%</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#E7F8EA]">
          <div className="h-full rounded-full bg-[#3DDC7A]" style={{ width: `${journey}%` }} />
        </div>
      </section>

      <Link href="/learn/offline" className="mt-3 flex items-center gap-3 rounded-[26px] bg-white px-4 py-3.5 shadow-[0_10px_24px_rgba(106,56,224,0.06)]">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-soft text-purple" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4v10" /><path d="m8 10 4 4 4-4" /><path d="M5 19h14" /></svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-extrabold">Offline Learning</span>
          <span className="block text-[12px] font-bold text-navy/55">
            {downloads === 0 ? "No practice packs downloaded yet." : `You have ${downloads} practice pack${downloads === 1 ? "" : "s"} downloaded.`}
          </span>
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3DDC7A] text-sm text-white">✓</span>
      </Link>
    </Screen>
  );
}

function ActionTile({ href, tint, mark, label }: { href: string; tint: string; mark: string; label: string }) {
  return (
    <Link href={href} className="rounded-[24px] bg-white px-2 py-3 text-center shadow-[0_8px_20px_rgba(106,56,224,0.06)]">
      <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${tint}`}>{mark}</span>
      <span className="mt-2 block text-[12px] font-extrabold leading-tight">{label}</span>
    </Link>
  );
}
