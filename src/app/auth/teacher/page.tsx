import Link from "next/link";
import { PhoneFrame } from "@/components/layout/phone-frame";
import { RegisterForm } from "@/features/auth/register-form";

export default function TeacherAuthPage() {
  return (
    <PhoneFrame>
      <Link href="/role" className="text-sm font-extrabold text-purple">
        Back
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold">Teacher account</h1>
      <p className="mt-2 font-semibold text-navy/70">
        Teacher accounts need approval before class tools are available.
      </p>
      <RegisterForm role="teacher" submitLabel="Create teacher account" />
      <p className="mt-4 text-center text-sm font-bold">
        <Link href="/auth/login" className="text-purple">
          I already have an account
        </Link>
      </p>
    </PhoneFrame>
  );
}
