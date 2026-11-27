import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Screen({
  children,
  className,
  purple = false,
}: {
  children: ReactNode;
  className?: string;
  purple?: boolean;
}) {
  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-28 pt-5 sm:px-6 sm:pb-32 sm:pt-6 lg:px-10",
        purple ? "bg-purple text-white" : "bg-canvas text-navy",
        className,
      )}
    >
      {children}
    </main>
  );
}

export function TopBar({
  title,
  backHref,
  action,
}: {
  title: string;
  backHref?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-4 flex items-center gap-3">
      {backHref ? (
        <Link
          href={backHref}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-extrabold text-purple shadow-sm"
        >
          ←
        </Link>
      ) : (
        <span className="w-10" />
      )}
      <h1 className="flex-1 text-center text-[1.35rem] font-extrabold text-purple">{title}</h1>
      <span className="flex w-10 justify-end">{action}</span>
    </header>
  );
}

export function SoftCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-[28px] bg-white p-4 shadow-[0_10px_30px_rgba(109,77,255,0.08)]", className)}>
      {children}
    </section>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="mb-2 block text-sm font-extrabold text-purple">{children}</label>;
}
