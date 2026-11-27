"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const items = [
  { href: "/teacher", label: "Home" },
  { href: "/teacher/classes", label: "Classes" },
  { href: "/teacher/assignments", label: "Assignments" },
  { href: "/teacher/reports", label: "Reports" },
  { href: "/teacher/settings", label: "More" },
] as const;

export function TeacherTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/teacher/pending")) {
    return null;
  }

  return (
    <nav aria-label="Teacher" className="fixed inset-x-0 bottom-0 z-20 flex justify-center">
      <div className="w-full max-w-5xl border-t border-line bg-white px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1 sm:px-4">
        <ul className="flex">
          {items.map((item) => {
            const active = item.href === "/teacher" ? pathname === "/teacher" : pathname.startsWith(item.href);
            return (
              <li key={item.href} className="flex-1">
                <Link href={item.href} className={cn("flex min-h-14 items-center justify-center text-center text-[11px] font-extrabold", active ? "text-purple" : "text-navy/45")}>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
