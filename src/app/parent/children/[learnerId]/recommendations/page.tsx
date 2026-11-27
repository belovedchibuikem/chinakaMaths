"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Owl } from "@/components/brand/owl";
import { Screen, SoftCard, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicTint } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";

type Item = { topic_id: string; title: string };

export default function RecommendationsPage() {
  return (
    <AccountGate role="parent">
      {() => <Recommendations />}
    </AccountGate>
  );
}

function Recommendations() {
  const params = useParams<{ learnerId: string }>();
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: Item[] }>(`/api/v1/parent/children/${params.learnerId}/recommendations`)
      .then((response) => setItems(response.data))
      .catch(() => setError("Recommendations are available after the link is accepted."));
  }, [params.learnerId]);

  return (
    <Screen>
      <TopBar title="Learning Recommendations" backHref={`/parent/children/${params.learnerId}`} />
      <SoftCard className="bg-gradient-to-br from-purple-soft to-[#E7F8FF]">
        <div className="flex items-center gap-3">
          <Owl className="h-20 w-20" />
          <div>
            <p className="font-extrabold text-purple">Chinka&apos;s Learning Plan</p>
            <p className="text-sm font-bold text-navy/70">Topics this learner has not practised yet.</p>
          </div>
        </div>
      </SoftCard>
      {error ? <div className="mt-4"><ErrorState title="Recommendations" message={error} /></div> : null}
      {!items && !error ? <Spinner label="Loading recommendations…" /> : null}
      {items && items.length === 0 ? <EmptyState title="Nothing waiting">Every published topic already has a completed practice session.</EmptyState> : null}
      <ul className="mt-4 space-y-3">
        {items?.map((item) => (
          <li key={item.topic_id} className={`rounded-[22px] px-4 py-4 ${topicTint(null, item.title)}`}>
            <p className="font-extrabold">{item.title}</p>
            <p className="text-sm font-bold text-navy/70">Suggested from the published curriculum.</p>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 min-h-14 w-full rounded-full bg-purple font-extrabold text-white"
        onClick={() => setNotice("Your child starts the suggested topic from their own Topics list. This does not create an assignment.")}
      >
        Assign Practice
      </button>
      {notice ? <p className="mt-3 text-sm font-bold text-navy/70">{notice}</p> : null}
    </Screen>
  );
}
