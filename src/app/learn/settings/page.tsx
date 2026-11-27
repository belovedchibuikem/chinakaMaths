"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Chinedu } from "@/components/brand/cast";
import { Screen, SoftCard, TopBar } from "@/components/design/shell";
import { AccountGate } from "@/features/auth/account-gate";
import type { Account } from "@/lib/api/auth";
import { logoutAccount } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";

type Prefs = { readAloud: boolean; sound: boolean; text: "sm" | "md" | "lg"; theme: "light" | "dark" };

const defaultPrefs: Prefs = { readAloud: true, sound: true, text: "md", theme: "light" };
const prefKey = "chinka-learner-prefs";
const prefListeners = new Set<() => void>();

function readPrefSnapshot(): string {
  return window.localStorage.getItem(prefKey) ?? "";
}

function writePrefs(next: Prefs) {
  window.localStorage.setItem(prefKey, JSON.stringify(next));
  document.documentElement.dataset.theme = next.theme;
  document.documentElement.style.fontSize = next.text === "sm" ? "15px" : next.text === "lg" ? "18px" : "16px";
  prefListeners.forEach((listener) => listener());
}

function usePrefs(): Prefs {
  const raw = useSyncExternalStore(
    (listener) => {
      prefListeners.add(listener);
      return () => prefListeners.delete(listener);
    },
    readPrefSnapshot,
    () => "",
  );

  if (raw === "") return defaultPrefs;
  try {
    return { ...defaultPrefs, ...(JSON.parse(raw) as Prefs) };
  } catch {
    return defaultPrefs;
  }
}

export default function LearnerSettingsPage() {
  return (
    <AccountGate role="learner">
      {(account) => <Settings account={account} />}
    </AccountGate>
  );
}

function savedPackCount(): number {
  try {
    const parsed = JSON.parse(window.localStorage.getItem("chinka-offline-packs") ?? "[]") as unknown[];
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function Settings({ account }: { account: Account }) {
  const router = useRouter();
  const prefs = usePrefs();
  const packs = useSyncExternalStore(() => () => undefined, savedPackCount, () => 0);
  const [subtitle, setSubtitle] = useState("Mathematics");
  const [syncedAt, setSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ class_level_id: string | null }>("/api/v1/learner/profile")
      .then(async (profile) => {
        const levels = await apiFetch<{ data: { id: string; name: string }[] }>("/api/v1/classes/available");
        const name = levels.data.find((level) => level.id === profile.class_level_id)?.name;
        if (active && name) setSubtitle(`${name} • Mathematics`);
      })
      .catch(() => undefined);
    apiFetch<{ last_event_at: string | null }>("/api/v1/sync/status")
      .then((status) => {
        if (active) setSyncedAt(status.last_event_at);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  function update(next: Prefs) {
    writePrefs(next);
  }

  return (
    <Screen>
      <TopBar title="Learner Settings" backHref="/learn/more" />
      <SoftCard className="flex items-center gap-3">
        <span className="overflow-hidden rounded-full bg-[#F6C453]">
          <Chinedu className="h-14 w-14" />
        </span>
        <div>
          <p className="font-extrabold">{account.name}</p>
          <p className="text-sm font-bold text-navy/60">{subtitle}</p>
        </div>
      </SoftCard>
      <h2 className="mt-5 font-extrabold text-purple">Learning Preferences</h2>
      <SoftCard className="mt-2 space-y-4">
        <Toggle label="Read Questions Aloud" detail="Let Chinka read questions and explanations" checked={prefs.readAloud} onChange={(readAloud) => update({ ...prefs, readAloud })} />
        <Toggle label="Sound Effects" detail="Play upbeat sounds when you learn" checked={prefs.sound} onChange={(sound) => update({ ...prefs, sound })} />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-extrabold">Text Size</p>
            <p className="text-xs font-bold text-navy/55">Small, medium, or large</p>
          </div>
          <div className="flex gap-1">
            {(["sm", "md", "lg"] as const).map((size) => (
              <button key={size} type="button" onClick={() => update({ ...prefs, text: size })} className={`flex h-9 w-9 items-center justify-center rounded-full font-extrabold ${prefs.text === size ? "bg-purple text-white" : "bg-purple-soft"} ${size === "lg" ? "text-lg" : size === "md" ? "text-base" : "text-sm"}`}>
                A
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-extrabold">Display Theme</p>
            <p className="text-xs font-bold text-navy/55">Light or dark</p>
          </div>
          <div className="flex gap-2">
            {(["light", "dark"] as const).map((theme) => (
              <button key={theme} type="button" onClick={() => update({ ...prefs, theme })} className={`rounded-full px-3 py-1 text-sm font-extrabold capitalize ${prefs.theme === theme ? "bg-purple text-white" : "bg-purple-soft"}`}>{theme === "light" ? "☀ Light" : "☾ Dark"}</button>
            ))}
          </div>
        </div>
      </SoftCard>
      <h2 className="mt-5 font-extrabold text-purple">Learning Support</h2>
      <SoftCard className="mt-2 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-extrabold">Hint Style</p>
            <p className="text-xs font-bold text-navy/55">How hints are shown</p>
          </div>
          <span className="rounded-full bg-purple-soft px-3 py-1 text-xs font-extrabold text-purple">Step-by-step</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-extrabold">Explanation Depth</p>
            <p className="text-xs font-bold text-navy/55">How the worked solution is written</p>
          </div>
          <span className="rounded-full bg-purple-soft px-3 py-1 text-xs font-extrabold text-purple">Standard</span>
        </div>
      </SoftCard>
      <h2 className="mt-5 font-extrabold text-purple">App & Account</h2>
      <ul className="mt-2 space-y-2">
        <li>
          <Link href="/learn/offline" className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4">
            <span>
              <span className="block font-extrabold">Offline Downloads</span>
              <span className="block text-xs font-bold text-navy/55">{packs} pack{packs === 1 ? "" : "s"} saved</span>
            </span>
            <span>›</span>
          </Link>
        </li>
        <li className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4">
          <span>
            <span className="block font-extrabold">Sync & Updates</span>
            <span className="block text-xs font-bold text-navy/55">{syncedAt ? `Last synced ${new Date(syncedAt).toLocaleString()}` : "Not synced yet"}</span>
          </span>
          <span className="text-mint">✓</span>
        </li>
        <li>
          <Link href="/auth/forgot" className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">
            Account & Safety
            <span>›</span>
          </Link>
        </li>
      </ul>
      <button
        type="button"
        className="mt-6 min-h-12 w-full rounded-full bg-white font-extrabold text-coral ring-1 ring-line"
        onClick={() => {
          void logoutAccount().finally(() => router.push("/auth/login"));
        }}
      >
        Sign Out
      </button>
    </Screen>
  );
}

function Toggle({ label, detail, checked, onChange }: { label: string; detail: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span>
        <span className="block font-extrabold">{label}</span>
        <span className="block text-xs font-bold text-navy/55">{detail}</span>
      </span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`h-7 w-12 rounded-full p-1 ${checked ? "bg-mint" : "bg-line"}`}>
        <span className={`block h-5 w-5 rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}
