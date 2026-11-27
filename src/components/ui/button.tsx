import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-purple text-white hover:bg-purple-deep",
  sunshine: "bg-sunshine text-navy hover:brightness-95",
  mint: "bg-mint text-white hover:brightness-95",
  coral: "bg-coral text-white hover:brightness-95",
  ghost: "bg-white text-purple ring-1 ring-line hover:bg-canvas",
} as const;

type Variant = keyof typeof variants;

const classes = (variant: Variant, fullWidth?: boolean, className?: string) =>
  cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-base font-extrabold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    fullWidth && "w-full",
    className,
  );

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  fullWidth = false,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={classes(variant, fullWidth, className)} {...props} />;
}

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  fullWidth?: boolean;
  className?: string;
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  fullWidth = false,
  className,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={classes(variant, fullWidth, className)}>
      {children}
    </Link>
  );
}
