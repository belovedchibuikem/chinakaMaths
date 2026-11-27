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

export function currentAccount(): Promise<Account> {
  return apiFetch<Account>("/api/v1/auth/me");
}

export function logoutAccount(): Promise<void> {
  return apiFetch<void>("/api/v1/auth/logout", { method: "POST" });
}
