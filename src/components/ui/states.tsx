import type { ReactNode } from "react";
import { Owl } from "@/components/brand/owl";

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-8 text-center">
      <Owl className="h-28 w-28" />
      <h2 className="text-2xl font-extrabold text-navy">{title}</h2>
      <div className="max-w-sm text-base font-semibold text-navy/80">{children}</div>
    </div>
  );
}

export function ErrorState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div role="alert" className="rounded-3xl bg-coral/15 px-5 py-4 text-navy">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <p className="mt-1 font-semibold">{message}</p>
    </div>
  );
}
