"use client";

import { useEffect, useState } from "react";
import { Owl } from "@/components/brand/owl";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Badge = { id: string; title: string; earned: boolean };
type Filter = "all" | "earned" | "open";

const details: Record<string, string> = {
  first_practice: "Answer your first practice question.",
  topic_complete: "Finish a topic after you have practised it.",
  perfect_session: "Finish a practice set with every answer correct.",
};

export default function AchievementsPage() {
  return (
    <AccountGate role="learner">
      {() => <Achievements />}
    </AccountGate>
  );
}

function Achievements() {
  const [badges, setBadges] = useState<Badge[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    apiFetch<{ data: Badge[] }>("/api/v1/learner/achievements")
      .then((response) => setBadges(response.data))
      .catch(() => setError("Achievements could not be loaded."));
  }, []);

  if (error) return <Screen><ErrorState title="Achievements" message={error} /></Screen>;
  if (!badges) return <Screen><Spinner label="Loading achievements…" /></Screen>;

  const earned = badges.filter((badge) => badge.earned).length;
  const remaining = badges.length - earned;
  const progress = badges.length === 0 ? 0 : Math.round((earned / badges.length) * 100);
  const visible = badges.filter((badge) => (filter === "earned" ? badge.earned : filter === "open" ? !badge.earned : true));

  return (
    <Screen>
      <TopBar title="My Achievements" backHref="/learn" />
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#EFE9FF] to-[#E7F6FF] px-4 py-5 text-center shadow-[0_10px_30px_rgba(106,56,224,0.08)] sm:px-8">
        <Owl className="mx-auto h-24 w-24 sm:h-28 sm:w-28" />
        <h2 className="text-2xl font-extrabold text-purple">My Learning Rewards</h2>
        <p className="mx-auto mt-1 max-w-md text-sm font-bold text-navy/60">Badges you earn by practising. Each one records something you have already done.</p>
        <div className="mx-auto mt-4 grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
          <Stat value={earned} label="Earned" />
          <Stat value={badges.length} label="Badges" />
          <Stat value={remaining} label="To earn" />
        </div>
        <div className="mx-auto mt-4 max-w-lg text-left">
          <div className="flex items-center justify-between text-xs font-extrabold text-navy/60">
            <span>{earned} of {badges.length} earned</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-mint" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-full bg-white p-1 text-center text-sm font-extrabold shadow-sm">
        {([
          ["all", "All"],
          ["earned", "Earned"],
          ["open", "To earn"],
        ] as const).map(([value, label]) => (
          <button key={value} type="button" onClick={() => setFilter(value)} className={`min-h-10 rounded-full ${filter === value ? "bg-purple text-white" : "text-navy/60"}`}>
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-4 rounded-[24px] bg-white px-4 py-6 text-center text-sm font-bold text-navy/60">Nothing in this list yet.</p>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((badge) => (
            <li key={badge.id} className={`flex gap-3 rounded-[24px] bg-white p-4 shadow-[0_8px_24px_rgba(106,56,224,0.06)] ${badge.earned ? "" : "ring-1 ring-line"}`}>
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${badge.earned ? "bg-purple text-white" : "bg-purple-soft text-purple"}`}>
                <BadgeMark earned={badge.earned} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-navy">{badge.title}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${badge.earned ? "bg-[#E7F8EE] text-[#1F8A4C]" : "bg-purple-soft text-navy/55"}`}>
                    {badge.earned ? "Earned" : "Not yet"}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold leading-snug text-navy/60">{details[badge.id] ?? "Keep practising to earn this badge."}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-white px-2 py-3 shadow-sm">
      <p className="text-xl font-extrabold text-purple">{value}</p>
      <p className="text-xs font-extrabold text-navy/60">{label}</p>
    </div>
  );
}

function BadgeMark({ earned }: { earned: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="12" cy="9" r="5" fill={earned ? "currentColor" : "none"} />
      <path d="m8.2 13.2-1.4 6.2 5.2-2.4 5.2 2.4-1.4-6.2" strokeLinejoin="round" />
    </svg>
  );
}
