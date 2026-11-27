import Link from "next/link";
import { Screen } from "@/components/design/shell";
import { RegisterForm } from "@/features/auth/register-form";

export default function ParentAuthPage() {
  return (
    <Screen className="pb-10">
      <Link href="/role" className="text-sm font-extrabold text-purple">
        Back
      </Link>
      <h1 className="mt-4 text-center text-3xl font-extrabold text-purple">Create Parent Account</h1>
      <p className="mt-2 text-center font-bold text-navy/70">
        You will only see learners who accept your link.
      </p>
      <RegisterForm role="parent" submitLabel="Create Parent Account" />
      <p className="mt-4 text-center text-sm font-extrabold">
        <Link href="/auth/login" className="text-purple">
          I already have an account
        </Link>
      </p>
    </Screen>
  );
}
