import Link from "next/link";
import { Owl } from "@/components/brand/owl";
import { Screen } from "@/components/design/shell";
import { ButtonLink } from "@/components/ui/button";

const points = [
  "Learn with AI-powered questions",
  "Get step-by-step explanations",
  "Practise and build confidence",
  "Track your progress and earn badges",
];

export default function WelcomePage() {
  return (
    <Screen className="items-center px-4 pt-8 text-center sm:px-6 sm:pt-10">
      <h1 className="text-3xl font-extrabold leading-[1.15] text-purple sm:text-4xl">
        Welcome to
        <br />
        ChinkaMathsSteps!
      </h1>
      <p className="mt-3 max-w-sm text-[15px] font-bold leading-snug text-navy/70">
        Your fun and intelligent Mathematics learning companion for Primary School.
      </p>
      <Owl className="my-2 h-32 w-32 sm:h-44 sm:w-44" />
      <ul className="w-full space-y-3.5 text-left">
        {points.map((point) => (
          <li key={point} className="flex items-center gap-3 text-[15px] font-extrabold">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-sm text-white">✓</span>
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-auto w-full max-w-md pt-8">
        <ButtonLink href="/role" fullWidth className="min-h-14 text-lg">
          Get Started →
        </ButtonLink>
        <Link href="/auth/login" className="mt-3 block min-h-12 py-3 text-center text-sm font-extrabold text-purple">
          I already have an account
        </Link>
      </div>
    </Screen>
  );
}
