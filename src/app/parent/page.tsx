"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Owl } from "@/components/brand/owl";
import { Screen, SoftCard } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import type { Account } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";

type Child = { id: string; status: string; learner_id: string; display_name: string | null };
type Progress = { questions_answered: number; questions_correct: number };

export default function ParentHomePage() {
  return (
    <AccountGate role="parent">
      {(account) => <Home account={account} />}
    </AccountGate>
  );
}

function Home({ account }: { account: Account }) {
  const [children, setChildren] = useState<Child[] | null>(null);
  const [family, setFamily] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: Child[] }>("/api/v1/parent/children")
      .then(async (response) => {
        if (!active) return;
        setChildren(response.data);
        const verified = response.data.filter((child) => child.status === "verified");
        const scores = await Promise.all(
          verified.map((child) =>
            apiFetch<{ data: Progress[] }>(`/api/v1/parent/children/${child.learner_id}/progress`).catch(() => ({ data: [] })),
          ),
        );
        const answered = scores.flatMap((item) => item.data).reduce((sum, row) => sum + row.questions_answered, 0);
        const correct = scores.flatMap((item) => item.data).reduce((sum, row) => sum + row.questions_correct, 0);
        if (active) setFamily(answered === 0 ? 0 : Math.round((correct / answered) * 100));
      })
      .catch(() => {
        if (active) setError("Your children could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <Screen><ErrorState title="Parent home" message={error} /></Screen>;
  if (!children) return <Screen><Spinner label="Loading your children…" /></Screen>;

  return (
    <Screen>
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-soft font-extrabold text-purple">{account.name.slice(0, 1)}</span>
        <div className="flex-1">
          <p className="text-lg font-extrabold">Hello, {account.name}!</p>
          <p className="text-sm font-bold text-navy/60">Parent / Guardian</p>
        </div>
      </header>
      <SoftCard className="mt-4 bg-gradient-to-br from-purple to-[#8B74FF] text-white">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-extrabold">My Children ({children.length})</h1>
            <Link href="/parent/children" className="mt-1 inline-block text-sm font-extrabold text-sunshine">+ Add Child</Link>
          </div>
          <Owl className="h-16 w-16" />
        </div>
        {children.length === 0 ? (
          <div className="mt-3"><EmptyState title="No linked learner yet">A learner accepts your link before progress appears here.</EmptyState></div>
        ) : (
          <ul className="mt-3 space-y-2">
            {children.map((child) => (
              <li key={child.id}>
                <Link href={child.status === "verified" ? `/parent/children/${child.learner_id}` : "/parent/children"} className="flex items-center justify-between rounded-2xl bg-white/15 px-3 py-3">
                  <span>
                    <span className="block font-extrabold">{child.display_name ?? "Learner"}</span>
                    <span className="block text-xs font-bold capitalize text-white/80">{child.status.replaceAll("_", " ")}</span>
                  </span>
                  <span>›</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SoftCard>
      <SoftCard className="mt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold">Overall Family Progress</h2>
          <span className="text-xl font-extrabold text-purple">{family ?? 0}%</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-purple-soft">
          <div className="h-full rounded-full bg-mint" style={{ width: `${family ?? 0}%` }} />
        </div>
      </SoftCard>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link href="/parent/reports" className="rounded-[24px] bg-white px-4 py-4 text-center font-extrabold shadow-sm">Learning Reports</Link>
        <Link href="/parent/children" className="rounded-[24px] bg-[#E5DCFF] px-4 py-4 text-center font-extrabold">Recommendations</Link>
        <Link href="/parent/reports" className="rounded-[24px] bg-[#FFF3C4] px-4 py-4 text-center font-extrabold">Activity</Link>
        <Link href="/parent/more" className="rounded-[24px] bg-[#DFF8D8] px-4 py-4 text-center font-extrabold">More</Link>
      </div>
    </Screen>
  );
}
