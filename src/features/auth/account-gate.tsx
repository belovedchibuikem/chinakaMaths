"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { currentAccount, homeFor, logoutAccount, rememberReturn, type Account, type AccountRole } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/types";

export function AccountGate({
  role,
  showSignOut = true,
  children,
}: {
  role: AccountRole;
  showSignOut?: boolean;
  children: (account: Account) => ReactNode;
}) {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    currentAccount()
      .then((next) => {
        if (!active) {
          return;
        }

        if (next.role !== role) {
          router.replace(homeFor(next));
          return;
        }

        const path = window.location.pathname;
        if (next.role === "teacher" && next.status === "pending_approval" && path !== "/teacher/pending") {
          router.replace("/teacher/pending");
          return;
        }

        if (next.role === "teacher" && next.status === "active" && path === "/teacher/pending") {
          router.replace("/teacher");
          return;
        }

        rememberReturn();
        setAccount(next);
      })
      .catch((reason: unknown) => {
        if (!active) {
          return;
        }

        if (reason instanceof ApiRequestError && reason.status === 401) {
          router.replace("/auth/login");
          return;
        }

        setError(reason instanceof ApiRequestError ? reason.message : "The account could not be loaded.");
      });

    return () => {
      active = false;
    };
  }, [role, router]);

  if (error) {
    return <ErrorState title="Account" message={error} />;
  }

  if (!account) {
    return <Spinner label="Loading your account…" />;
  }

  return (
    <div className="space-y-6">
      {children(account)}
      {showSignOut ? (
        <Button
          variant="ghost"
          fullWidth
          onClick={() => {
            void logoutAccount().finally(() => router.replace("/auth/login"));
          }}
        >
          Sign out
        </Button>
      ) : null}
    </div>
  );
}
