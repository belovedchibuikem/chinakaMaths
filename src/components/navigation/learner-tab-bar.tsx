"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const items = [
  { href: "/learn", label: "Home", icon: "home" },
  { href: "/learn/topics", label: "Topics", icon: "topics" },
  { href: "/learn/practice", label: "Practice", icon: "practice" },
  { href: "/learn/progress", label: "Progress", icon: "progress" },
  { href: "/learn/more", label: "More", icon: "more" },
] as const;

export function LearnerTabBar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Learner" className="fixed inset-x-0 bottom-0 z-20 flex justify-center">
      <div className="w-full max-w-5xl rounded-t-[22px] border-t border-line bg-white px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-10px_30px_rgba(106,56,224,0.08)] sm:px-4">
        <ul className="flex items-stretch justify-between">
          {items.map((item) => {
            const active = item.href === "/learn" ? pathname === "/learn" : pathname.startsWith(item.href);
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold sm:min-h-16 sm:text-sm",
                    active ? "text-purple" : "text-[#9AA0B5]",
                  )}
                >
                  <NavIcon name={item.icon} active={active} />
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

function NavIcon({ name, active }: { name: string; active: boolean }) {
  const stroke = active ? "#6A38E0" : "#9AA0B5";
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill={active ? stroke : "none"} stroke={stroke} strokeWidth="1.8" aria-hidden>
      {name === "home" ? <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" /> : null}
      {name === "topics" ? (
        <>
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </>
      ) : null}
      {name === "practice" ? <path d="M9 7.5v9l8-4.5z" /> : null}
      {name === "progress" ? <path d="M5 19V10M12 19V5M19 19v-7" strokeLinecap="round" /> : null}
      {name === "more" ? (
        <>
          <circle cx="6" cy="12" r="1.3" fill={stroke} />
          <circle cx="12" cy="12" r="1.3" fill={stroke} />
          <circle cx="18" cy="12" r="1.3" fill={stroke} />
        </>
      ) : null}
    </svg>
  );
}
