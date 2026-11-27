"use client";

import Link from "next/link";
import { Screen, TopBar } from "@/components/design/shell";
import { DonateAccount } from "@/components/support/donate-account";
import { AccountGate } from "@/features/auth/account-gate";

const links = [
  { href: "/parent/settings", title: "Parent Settings", detail: "Account, notifications and sign out" },
  { href: "/parent/children", title: "Children & Access", detail: "Link a learner and open progress" },
  { href: "/parent/reports", title: "Learning Reports", detail: "Progress and activity for each child" },
];

export default function ParentMorePage() {
  return (
    <AccountGate role="parent">
      {() => (
        <Screen>
          <TopBar title="More" />
          <ul className="space-y-3">
            {links.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex min-h-16 items-center justify-between rounded-[24px] bg-white px-4">
                  <span>
                    <span className="block font-extrabold text-purple">{item.title}</span>
                    <span className="block text-sm font-bold text-navy/60">{item.detail}</span>
                  </span>
                  <span>›</span>
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="mb-2 mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-navy/45">Support</h2>
          <DonateAccount />
        </Screen>
      )}
    </AccountGate>
  );
}
