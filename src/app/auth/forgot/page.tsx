import Link from "next/link";
import { PhoneFrame } from "@/components/layout/phone-frame";
import { ForgotForm } from "@/features/auth/forgot-form";

export default function ForgotPage() {
  return (
    <PhoneFrame>
      <Link href="/auth/login" className="text-sm font-extrabold text-purple">
        Back to sign in
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold">Reset password</h1>
      <p className="mt-2 font-semibold text-navy/70">
        If an account exists for the email, a reset link is sent. The reply is the same either way.
      </p>
      <ForgotForm />
    </PhoneFrame>
  );
}
