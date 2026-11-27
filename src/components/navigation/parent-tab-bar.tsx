"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const items = [
  { href: "/parent", label: "Home", icon: "⌂" },
  { href: "/parent/children", label: "Children", icon: "☺" },
  { href: "/parent/reports", label: "Reports", icon: "▤" },
  { href: "/parent/more", label: "More", icon: "•••" },
] as const;

export function ParentTabBar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Parent" className="fixed inset-x-0 bottom-0 z-20 flex justify-center">
      <div className="w-full max-w-5xl border-t border-line bg-white px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-8px_24px_rgba(106,56,224,0.06)] sm:px-4">
        <ul className="flex items-stretch justify-between">
          {items.map((item) => {
            const active = item.href === "/parent" ? pathname === "/parent" : pathname.startsWith(item.href);
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold",
                    active ? "text-purple" : "text-navy/45",
                  )}
                >
                  <span aria-hidden className="text-base leading-none">
                    {item.icon}
                  </span>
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
