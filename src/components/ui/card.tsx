import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-line bg-white p-5 shadow-[0_10px_30px_rgba(99,91,219,0.08)]",
        className,
      )}
    >
      {children}
    </section>
  );
}
