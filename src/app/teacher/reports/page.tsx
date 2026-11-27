"use client";

import Link from "next/link";
import { Screen, TopBar } from "@/components/design/shell";
import { AccountGate } from "@/features/auth/account-gate";

export default function TeacherReportsPage() {
  return (
    <AccountGate role="teacher">
      {() => (
        <Screen className="bg-[#F7F4FF]">
          <TopBar title="Reports" />
          <p className="font-bold text-navy/70">Open an assignment to see each learner&apos;s recorded practice on that topic.</p>
          <Link href="/teacher/assignments" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-purple font-extrabold text-white">View assignments</Link>
        </Screen>
      )}
    </AccountGate>
  );
}
