"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Owl } from "@/components/brand/owl";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { topicMark, topicTint } from "@/features/learner/topics";
import { apiFetch } from "@/lib/api/client";

type Pack = { id: string; title: string; skill: string | null; formative: boolean };
type Downloaded = { id: string; title: string; questions: { id: string }[] };

const packKey = "chinka-offline-packs";
const packListeners = new Set<() => void>();

function readPackSnapshot(): string {
  return window.localStorage.getItem(packKey) ?? "[]";
}

function writePacks(packs: Downloaded[]) {
  window.localStorage.setItem(packKey, JSON.stringify(packs));
  packListeners.forEach((listener) => listener());
}

function useSavedPacks(): Downloaded[] {
  const raw = useSyncExternalStore(
    (listener) => {
      packListeners.add(listener);
      return () => packListeners.delete(listener);
    },
    readPackSnapshot,
    () => "[]",
  );

  try {
    return JSON.parse(raw) as Downloaded[];
  } catch {
    return [];
  }
}

export default function OfflinePage() {
  return (
    <AccountGate role="learner">
      {() => <Offline />}
    </AccountGate>
  );
}

function Offline() {
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [tab, setTab] = useState<"download" | "saved">("download");
  const saved = useSavedPacks();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: Pack[] }>("/api/v1/offline/packages")
      .then((response) => setPacks(response.data))
      .catch(() => setError("Practice packs could not be loaded."));
  }, []);

  async function download(pack: Pack) {
    setBusy(pack.id);
    setError(null);
    try {
      const file = await apiFetch<Downloaded>(`/api/v1/offline/packages/${pack.id}/download-ticket`, { method: "POST" });
      writePacks([file, ...saved.filter((item) => item.id !== file.id)]);
    } catch {
      setError("That pack could not be downloaded.");
    } finally {
      setBusy(null);
    }
  }

  function remove(id: string) {
    writePacks(saved.filter((item) => item.id !== id));
  }

  const savedCount = saved.length;
  const availableCount = packs?.length ?? 0;
  const storedPercent = availableCount === 0 ? 0 : Math.round((savedCount / availableCount) * 100);
  const visible = tab === "saved" ? packs?.filter((pack) => saved.some((item) => item.id === pack.id)) : packs;

  return (
    <Screen className="bg-[#F7F4FF] px-4 pt-4">
      <TopBar title="Offline Learning" backHref="/learn" />
      <p className="-mt-2 mb-3 text-center text-[13px] font-bold leading-snug text-navy/60">Download lessons and practice packs so you can learn without internet.</p>
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-b from-[#C8F0FF] to-[#B7E7A0] px-4 py-3 text-center">
        <Owl className="mx-auto h-28 w-28" />
      </section>
      <div className="mt-3 rounded-[24px] bg-white px-4 py-3 shadow-[0_10px_24px_rgba(106,56,224,0.06)]">
        <div className="flex items-center justify-between">
          <p className="font-extrabold">Saved on this device</p>
          <p className="font-extrabold text-purple">{storedPercent}%</p>
        </div>
        <p className="text-xs font-bold text-navy/55">{savedCount} of {availableCount} practice packs</p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#E7F8EA]">
          <div className="h-full rounded-full bg-[#3DDC7A]" style={{ width: `${storedPercent}%` }} />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-full bg-white p-1 text-center text-sm font-extrabold">
        <button type="button" onClick={() => setTab("download")} className={`min-h-10 rounded-full ${tab === "download" ? "bg-purple text-white" : "text-navy/60"}`}>Download</button>
        <button type="button" onClick={() => setTab("saved")} className={`min-h-10 rounded-full ${tab === "saved" ? "bg-purple text-white" : "text-navy/60"}`}>My Downloads</button>
      </div>
      {error ? <div className="mt-4"><ErrorState title="Downloads" message={error} /></div> : null}
      {!packs && !error ? <Spinner label="Loading packs…" /> : null}
      <h2 className="mb-2 mt-4 text-[15px] font-extrabold text-navy">{tab === "saved" ? "My Downloads" : "Available for Download"}</h2>
      {visible && visible.length === 0 ? <EmptyState title={tab === "saved" ? "Nothing saved yet" : "No packs"}>Published practice packs will appear here.</EmptyState> : null}
      <ul className="space-y-3">
        {visible?.map((pack) => {
          const stored = saved.find((item) => item.id === pack.id);
          return (
            <li key={pack.id} className="flex items-center gap-3 rounded-[22px] bg-white px-3 py-3 shadow-[0_8px_18px_rgba(106,56,224,0.05)]">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg font-extrabold text-[#3A2E86] ${topicTint(pack.skill, pack.title)}`}>{topicMark(pack.title, pack.skill)}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-extrabold">{pack.title} Practice Pack</span>
                <span className="block text-[12px] font-bold text-navy/55">
                  {stored ? `${stored.questions.length} formative questions saved` : "5 formative questions, with a hint and an explanation"}
                </span>
              </span>
              {stored ? (
                <span className="flex flex-col items-end gap-1">
                  <Link href={`/learn/offline/${pack.id}`} className="text-sm font-extrabold text-purple">Practise</Link>
                  <button type="button" className="text-sm font-extrabold text-coral" onClick={() => remove(pack.id)}>Remove</button>
                </span>
              ) : (
                <button type="button" aria-label={`Download ${pack.title}`} disabled={busy === pack.id} onClick={() => void download(pack)} className="flex h-10 w-10 items-center justify-center rounded-full bg-purple text-white">
                  {busy === pack.id ? "…" : "↓"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 rounded-[22px] bg-[#E7F3FF] px-4 py-3 text-sm font-bold leading-snug text-[#24527A]">
        You can learn, practise, and review downloaded topics on this device. Results stay formative until you are online to sync them.
      </p>
    </Screen>
  );
}
