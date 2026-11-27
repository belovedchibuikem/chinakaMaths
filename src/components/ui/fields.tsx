import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function Field({ label, hint, error, children }: FieldProps) {
  const hintId = hint ? `${label}-hint` : undefined;
  const errorId = error ? `${label}-error` : undefined;

  return (
    <label className="flex w-full flex-col gap-2 text-sm font-bold text-navy">
      {label}
      {children}
      {hint ? (
        <span id={hintId} className="text-sm font-semibold text-navy/70">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} className="text-sm font-bold text-coral" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

const controlClass =
  "min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base font-semibold text-navy outline-none focus-visible:border-purple focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple";

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function SelectInput({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(controlClass, className)} {...props}>
      {children}
    </select>
  );
}
