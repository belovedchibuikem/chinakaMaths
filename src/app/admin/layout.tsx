"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AccountGate } from "@/features/auth/account-gate";
import { cn } from "@/lib/cn";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/classes", label: "Classes" },
  { href: "/admin/subjects", label: "Subjects" },
  { href: "/admin/curriculum", label: "Curriculum" },
  { href: "/admin/ai", label: "AI settings" },
  { href: "/admin/quality", label: "AI quality" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/donations", label: "Donations" },
  { href: "/admin/settings", label: "Platform settings" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AccountGate role="administrator">
      {() => (
        <div className="mx-auto flex min-h-dvh w-full max-w-6xl bg-canvas">
          <aside className="hidden w-60 shrink-0 bg-[#3B2A86] p-4 text-white md:block">
            <p className="text-lg font-extrabold">ChinkaMathsSteps</p>
            <p className="mb-4 text-xs font-bold text-white/70">Admin portal</p>
            <ul className="space-y-1">
              {links.map((link) => {
                const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
                return (
                  <li key={link.href}>
                    <Link href={link.href} className={cn("block rounded-2xl px-3 py-2 text-sm font-extrabold", active ? "bg-white text-purple" : "text-white/85")}>
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>
          <div className="min-w-0 flex-1">
            <div className="flex gap-2 overflow-x-auto p-3 md:hidden">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="shrink-0 rounded-full bg-white px-3 py-2 text-xs font-extrabold text-purple">
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="p-4">{children}</div>
          </div>
        </div>
      )}
    </AccountGate>
  );
}
