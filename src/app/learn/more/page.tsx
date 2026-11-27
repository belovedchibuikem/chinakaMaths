"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Screen, TopBar } from "@/components/design/shell";
import { DonateAccount } from "@/components/support/donate-account";
import { AccountGate } from "@/features/auth/account-gate";
import { logoutAccount, type Account } from "@/lib/api/auth";

const learnLinks = [
  { href: "/learn/offline", title: "Offline Learning", detail: "Download packs and practise without internet", icon: "download" },
  { href: "/learn/achievements", title: "Achievements", detail: "Badges you have earned", icon: "badge" },
  { href: "/learn/progress", title: "My Progress", detail: "Accuracy across your topics", icon: "chart" },
] as const;

export default function MorePage() {
  return (
    <AccountGate role="learner" showSignOut={false}>
      {(account) => <More account={account} />}
    </AccountGate>
  );
}

function More({ account }: { account: Account }) {
  const router = useRouter();
  const initial = account.name.trim().slice(0, 1).toUpperCase() || "L";

  return (
    <Screen>
      <TopBar title="More" />
      <section className="flex items-center gap-4 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_rgba(106,56,224,0.08)] sm:p-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-purple text-xl font-extrabold text-white">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold">{account.name}</p>
          <p className="truncate text-sm font-bold text-navy/55">{account.email}</p>
          <p className="mt-1 text-xs font-extrabold uppercase tracking-wide text-purple">Learner</p>
        </div>
      </section>

      <h2 className="mb-2 mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-navy/45">Learning</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {learnLinks.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex min-h-[4.5rem] items-center gap-3 rounded-[24px] bg-white px-4 py-3 shadow-[0_8px_24px_rgba(106,56,224,0.06)] transition hover:bg-purple-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple"
            >
              <MenuIcon name={item.icon} />
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-navy">{item.title}</span>
                <span className="block text-sm font-bold text-navy/55">{item.detail}</span>
              </span>
              <span aria-hidden className="text-xl font-bold text-navy/30">›</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-2 mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-navy/45">Support</h2>
      <DonateAccount />

      <h2 className="mb-2 mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-navy/45">Account</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        <li>
          <Link
            href="/learn/settings"
            className="flex min-h-[4.5rem] items-center gap-3 rounded-[24px] bg-white px-4 py-3 shadow-[0_8px_24px_rgba(106,56,224,0.06)] transition hover:bg-purple-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple"
          >
            <MenuIcon name="settings" />
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold text-navy">Learner Settings</span>
              <span className="block text-sm font-bold text-navy/55">Reading, sound, text size and theme</span>
            </span>
            <span aria-hidden className="text-xl font-bold text-navy/30">›</span>
          </Link>
        </li>
      </ul>

      <button
        type="button"
        className="mt-6 min-h-12 w-full rounded-full bg-white font-extrabold text-coral shadow-[0_8px_24px_rgba(106,56,224,0.06)] sm:max-w-sm"
        onClick={() => {
          void logoutAccount().finally(() => router.replace("/auth/login"));
        }}
      >
        Sign out
      </button>
    </Screen>
  );
}

function MenuIcon({ name }: { name: "download" | "badge" | "chart" | "settings" }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-purple-soft text-purple">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        {name === "download" ? (
          <>
            <path d="M12 4v10" strokeLinecap="round" />
            <path d="m8 10 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 19h14" strokeLinecap="round" />
          </>
        ) : null}
        {name === "badge" ? (
          <>
            <circle cx="12" cy="9" r="5" />
            <path d="m8.5 13.5-1.5 6 5-2.5 5 2.5-1.5-6" strokeLinejoin="round" />
          </>
        ) : null}
        {name === "chart" ? <path d="M5 19V10M12 19V5M19 19v-7" strokeLinecap="round" /> : null}
        {name === "settings" ? (
          <>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" strokeLinecap="round" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
