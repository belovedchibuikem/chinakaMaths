import Link from "next/link";
import { Owl } from "@/components/brand/owl";
import { Screen } from "@/components/design/shell";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <Screen className="pb-10">
      <section className="overflow-hidden rounded-[32px] bg-gradient-to-br from-[#8B74FF] to-[#5B3FE0] px-5 py-6 text-white">
        <div className="flex items-center gap-3">
          <Owl className="h-24 w-24" />
          <div>
            <h1 className="text-2xl font-extrabold leading-tight">Welcome, Parent/Guardian!</h1>
            <p className="mt-1 text-sm font-bold text-white/85">Monitor your child&apos;s learning, progress and achievements.</p>
          </div>
        </div>
      </section>
      <LoginForm />
      <p className="mt-4 text-center text-sm font-extrabold">
        <Link href="/auth/forgot" className="text-purple">Forgot Password?</Link>
      </p>
      <p className="mt-2 text-center text-sm font-bold text-navy/60">or</p>
      <p className="mt-2 text-center text-sm font-extrabold">
        <Link href="/auth/parent" className="text-purple">Create Parent Account</Link>
      </p>
      <p className="mt-4 text-center text-xs font-bold text-navy/50">
        <Link href="/role">Learners and teachers start from role selection</Link>
      </p>
    </Screen>
  );
}
