import { apiFetch } from "./client";

export type AccountRole = "learner" | "parent" | "teacher" | "administrator";

export type Account = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  status: "active" | "pending_approval" | "suspended";
  email_verified: boolean;
};

export function homeFor(account: Pick<Account, "role" | "status">): string {
  if (account.role === "parent") {
    return "/parent";
  }

  if (account.role === "teacher") {
    return account.status === "pending_approval" ? "/teacher/pending" : "/teacher";
  }

  if (account.role === "administrator") {
    return "/admin";
  }

  return "/learn";
}

const RETURNING_KEY = "chinka-returning";

export function rememberReturn(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(RETURNING_KEY, "1");
}

export function isReturning(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(RETURNING_KEY) === "1";
}

export function currentAccount(options?: { redirectOn401?: boolean }): Promise<Account> {
  return apiFetch<Account>("/api/v1/auth/me", { redirectOn401: options?.redirectOn401 ?? true });
}

export function logoutAccount(): Promise<void> {
  return apiFetch<void>("/api/v1/auth/logout", { method: "POST" });
}
