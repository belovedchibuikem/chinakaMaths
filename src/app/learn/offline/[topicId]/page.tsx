"use client";

import { useParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Screen, TopBar } from "@/components/design/shell";
import { Button } from "@/components/ui/button";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";

type Question = { id: string; prompt: string; correct_answer: string };
type Pack = { id: string; title: string; questions: Question[] };
type Queued = { event_id: string; type: "practice_answer"; topic_id: string; question_id: string; response: string; client_submitted_at: string };

const packKey = "chinka-offline-packs";
const queueKey = "chinka-sync-queue";

function readPacks(): Pack[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(packKey) ?? "[]") as Pack[];
  } catch {
    return [];
  }
}

export default function OfflinePracticePage() {
  return (
    <AccountGate role="learner">
      {() => <Practice />}
    </AccountGate>
  );
}

function Practice() {
  const params = useParams<{ topicId: string }>();
  const raw = useSyncExternalStore(() => () => undefined, () => window.localStorage.getItem(packKey) ?? "[]", () => "[]");
  const packs = (() => {
    try {
      return JSON.parse(raw) as Pack[];
    } catch {
      return [];
    }
  })();
  const pack = packs.find((item) => item.id === params.topicId) ?? readPacks().find((item) => item.id === params.topicId);
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState("");
  const [note, setNote] = useState<string | null>(null);

  if (!pack) {
    return (
      <Screen>
        <TopBar title="Offline practice" backHref="/learn/offline" />
        <p className="font-bold">Download this pack before practising it offline.</p>
      </Screen>
    );
  }

  const question = pack.questions[index];

  function queueAnswer() {
    if (!question || !pack) return;
    const event: Queued = {
      event_id: crypto.randomUUID(),
      type: "practice_answer",
      topic_id: pack.id,
      question_id: question.id,
      response,
      client_submitted_at: new Date().toISOString(),
    };
    const existing = JSON.parse(window.localStorage.getItem(queueKey) ?? "[]") as Queued[];
    window.localStorage.setItem(queueKey, JSON.stringify([...existing, event]));
    const correct = response.trim() === question.correct_answer;
    setNote(correct ? "Saved on this device. That matches the formative answer." : "Saved on this device. The formative answer is different.");
    setResponse("");
  }

  async function sync() {
    const events = JSON.parse(window.localStorage.getItem(queueKey) ?? "[]") as Queued[];
    if (events.length === 0) {
      setNote("Nothing is waiting to sync.");
      return;
    }
    try {
      await apiFetch("/api/v1/sync/events", { method: "POST", body: JSON.stringify({ events }) });
      window.localStorage.setItem(queueKey, "[]");
      setNote("Synced. Each event was accepted, marked duplicate, or kept as a conflict.");
    } catch {
      setNote("Sync needs a connection. The answers stay on this device.");
    }
  }

  return (
    <Screen>
      <TopBar title={pack.title} backHref="/learn/offline" />
      <p className="text-sm font-bold text-navy/60">Formative practice. Question {index + 1} of {pack.questions.length}</p>
      {question ? <p className="mt-4 text-xl font-extrabold">{question.prompt}</p> : <p>This pack is finished.</p>}
      {question ? (
        <input className="mt-4 min-h-12 w-full rounded-2xl border border-line px-4 font-bold" value={response} onChange={(event) => setResponse(event.target.value)} inputMode="numeric" />
      ) : null}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button disabled={!question || response.trim() === ""} onClick={queueAnswer}>Save answer</Button>
        <Button variant="ghost" onClick={() => setIndex((value) => Math.min(pack.questions.length, value + 1))}>Next</Button>
      </div>
      <Button className="mt-3" variant="sunshine" fullWidth onClick={() => void sync()}>Sync when online</Button>
      {note ? <p className="mt-3 text-sm font-bold">{note}</p> : null}
    </Screen>
  );
}
