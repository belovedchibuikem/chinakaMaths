"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Screen, SoftCard, TopBar } from "@/components/design/shell";
import { AccountGate } from "@/features/auth/account-gate";
import { logoutAccount, type Account } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";

export default function ParentSettingsPage() {
  return (
    <AccountGate role="parent">
      {(account) => <Settings account={account} />}
    </AccountGate>
  );
}

function Settings({ account }: { account: Account }) {
  const router = useRouter();
  const [notify, setNotify] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const next = !notify;
    setNotify(next);
    setError(null);
    try {
      const response = await apiFetch<{ notify_progress: boolean }>("/api/v1/parent/notification-preferences", {
        method: "PATCH",
        body: JSON.stringify({ notify_progress: next }),
      });
      setNotify(response.notify_progress);
    } catch {
      setNotify(!next);
      setError("Notification preference could not be saved.");
    }
  }

  return (
    <Screen>
      <TopBar title="Parent Settings" backHref="/parent/more" />
      <SoftCard className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFE6CC] text-xl font-extrabold text-purple">{account.name.slice(0, 1)}</span>
        <div>
          <p className="font-extrabold">{account.name}</p>
          <p className="text-sm font-bold text-navy/60">Parent / Guardian</p>
        </div>
      </SoftCard>
      <h2 className="mt-5 font-extrabold text-purple">Account & Security</h2>
      <ul className="mt-2 space-y-2">
        <li className="rounded-[22px] bg-white px-4 py-3">
          <p className="text-xs font-extrabold text-navy/50">Email Address</p>
          <p className="font-extrabold">{account.email}</p>
        </li>
        <li><Link href="/auth/forgot" className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">Change Password <span>›</span></Link></li>
        <li className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">
          <span>Two-Factor Authentication</span>
          <span className="text-sm text-navy/50">Not available yet</span>
        </li>
      </ul>
      <h2 className="mt-5 font-extrabold text-purple">Children & Access</h2>
      <Link href="/parent/children" className="mt-2 flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">Manage My Children <span>›</span></Link>
      <h2 className="mt-5 font-extrabold text-purple">Notifications</h2>
      <div className="mt-2 flex items-center justify-between rounded-[22px] bg-white px-4 py-3">
        <span>
          <span className="block font-extrabold">Learning Updates</span>
          <span className="block text-xs font-bold text-navy/60">Progress notifications for linked children</span>
        </span>
        <button type="button" role="switch" aria-checked={notify} onClick={() => void toggle()} className={`h-7 w-12 rounded-full p-1 ${notify ? "bg-mint" : "bg-line"}`}>
          <span className={`block h-5 w-5 rounded-full bg-white ${notify ? "translate-x-5" : ""}`} />
        </button>
      </div>
      {error ? <p className="mt-2 text-sm font-bold text-coral">{error}</p> : null}
      <button type="button" className="mt-6 min-h-12 w-full rounded-full bg-white font-extrabold text-coral ring-1 ring-line" onClick={() => { void logoutAccount().finally(() => router.push("/auth/login")); }}>
        Sign Out
      </button>
    </Screen>
  );
}
