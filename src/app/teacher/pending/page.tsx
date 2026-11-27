"use client";

import { PhoneFrame } from "@/components/layout/phone-frame";
import { AccountGate } from "@/features/auth/account-gate";

export default function TeacherPendingPage() {
  return (
    <PhoneFrame>
      <AccountGate role="teacher">
        {(account) => (
          <div>
            <h1 className="text-3xl font-extrabold">Waiting for approval</h1>
            <p className="mt-3 font-semibold text-navy/80">
              {account.name}, your teacher account is {account.status.replaceAll("_", " ")}. Class tools stay closed
              until an administrator approves it.
            </p>
          </div>
        )}
      </AccountGate>
    </PhoneFrame>
  );
}
