import Link from "next/link";
import { PhoneFrame } from "@/components/layout/phone-frame";
import { RegisterForm } from "@/features/auth/register-form";

export default function LearnerAuthPage() {
  return (
    <PhoneFrame>
      <Link href="/role" className="text-sm font-extrabold text-purple">
        Back
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold">Learner account</h1>
      <p className="mt-2 font-semibold text-navy/70">
        You can learn without a school, class, or teacher. A guardian can be linked later.
      </p>
      <RegisterForm role="learner" submitLabel="Create learner account" />
      <p className="mt-4 text-center text-sm font-bold">
        <Link href="/auth/login" className="text-purple">
          I already have an account
        </Link>
      </p>
    </PhoneFrame>
  );
}
