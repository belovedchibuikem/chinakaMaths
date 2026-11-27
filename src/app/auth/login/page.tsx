import Link from "next/link";
import { Owl } from "@/components/brand/owl";
import { Screen } from "@/components/design/shell";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <Screen className="pb-10">
      <section className="overflow-hidden rounded-[32px] bg-gradient-to-br from-[#8B74FF] to-[#5B3FE0] px-5 py-6 text-white">
        <div className="flex items-center gap-3">
          <Owl className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold leading-tight">Welcome back</h1>
            <p className="mt-1 text-sm font-bold text-white/85">Sign in to continue. Learners go straight to their class.</p>
          </div>
        </div>
      </section>
      <LoginForm />
      <p className="mt-4 text-center text-sm font-extrabold">
        <Link href="/auth/forgot" className="text-purple">Forgot Password?</Link>
      </p>
      <p className="mt-2 text-center text-sm font-bold text-navy/60">or</p>
      <p className="mt-2 text-center text-sm font-extrabold">
        <Link href="/setup/profile" className="text-purple">New learner? Create a profile</Link>
      </p>
      <p className="mt-3 text-center text-sm font-bold text-navy/60">
        <Link href="/auth/parent" className="text-purple">Parent account</Link>
        <span className="px-2">·</span>
        <Link href="/auth/teacher" className="text-purple">Teacher account</Link>
      </p>
    </Screen>
  );
}
