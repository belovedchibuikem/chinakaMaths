"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Screen, SoftCard, TopBar } from "@/components/design/shell";
import { AccountGate } from "@/features/auth/account-gate";
import { logoutAccount, type Account } from "@/lib/api/auth";

export default function TeacherSettingsPage() {
  return (
    <AccountGate role="teacher">
      {(account) => <Settings account={account} />}
    </AccountGate>
  );
}

function Settings({ account }: { account: Account }) {
  const router = useRouter();
  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Teacher Settings" backHref="/teacher" />
      <SoftCard>
        <p className="text-lg font-extrabold">{account.name}</p>
        <p className="text-sm font-bold text-navy/60">{account.email}</p>
        <p className="mt-1 text-xs font-bold capitalize text-mint">{account.status.replaceAll("_", " ")}</p>
      </SoftCard>
      <ul className="mt-4 space-y-2">
        <li><Link href="/auth/forgot" className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">Change password <span>›</span></Link></li>
        <li className="flex min-h-14 items-center justify-between rounded-[22px] bg-white px-4 font-extrabold">Two-factor authentication <span className="text-sm text-navy/45">Not available yet</span></li>
      </ul>
      <button type="button" className="mt-6 min-h-12 w-full rounded-full bg-white font-extrabold text-coral ring-1 ring-line" onClick={() => { void logoutAccount().finally(() => router.push("/auth/login")); }}>
        Sign out
      </button>
    </Screen>
  );
}
