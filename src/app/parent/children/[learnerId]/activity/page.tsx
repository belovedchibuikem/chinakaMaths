"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicMark, topicTint } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";

type Item = { topic_id: string; title: string; completed_at: string };
type Child = { learner_id: string; display_name: string | null };

export default function ActivityPage() {
  return (
    <AccountGate role="parent">
      {() => <Activity />}
    </AccountGate>
  );
}

function Activity() {
  const params = useParams<{ learnerId: string }>();
  const [name, setName] = useState("Learner");
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Child[] }>("/api/v1/parent/children"),
      apiFetch<{ data: Item[] }>(`/api/v1/parent/children/${params.learnerId}/activity`),
    ])
      .then(([children, activity]) => {
        setName(children.data.find((child) => child.learner_id === params.learnerId)?.display_name ?? "Learner");
        setItems(activity.data);
      })
      .catch(() => setError("Activity is available after the link is accepted."));
  }, [params.learnerId]);

  return (
    <Screen>
      <TopBar title="Learning Activity" backHref={`/parent/children/${params.learnerId}`} />
      <p className="mb-4 text-center text-sm font-extrabold text-navy/60">{name}</p>
      {error ? <ErrorState title="Activity" message={error} /> : null}
      {!items && !error ? <Spinner label="Loading activity…" /> : null}
      {items && items.length === 0 ? <EmptyState title="No finished topics yet">Completed topics show up here with the date.</EmptyState> : null}
      <ul className="space-y-3">
        {items?.map((item) => (
          <li key={`${item.topic_id}-${item.completed_at}`} className={`rounded-[22px] px-4 py-3 ${topicTint(null, item.title)}`}>
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-purple">{topicMark(item.title)}</span>
              <span className="flex-1">
                <span className="block font-extrabold">{item.title}</span>
                <span className="block text-xs font-bold text-navy/60">{new Date(item.completed_at).toLocaleDateString()}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
