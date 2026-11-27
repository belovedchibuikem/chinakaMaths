import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  info: "bg-purple/10 text-purple-deep",
  success: "bg-mint/15 text-navy",
  warning: "bg-sunshine/25 text-navy",
  error: "bg-coral/15 text-navy",
} as const;

export function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: keyof typeof tones;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div role="status" className={cn("rounded-2xl px-4 py-3", tones[tone])}>
      <p className="font-extrabold">{title}</p>
      {children ? <div className="mt-1 text-sm font-semibold">{children}</div> : null}
    </div>
  );
}
