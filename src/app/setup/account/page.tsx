"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldLabel, Screen } from "@/components/design/shell";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";
import { rememberReturn } from "@/lib/api/auth";
import { readSetup } from "@/features/learner/setup";

export default function SaveAccountPage() {
  const router = useRouter();
  const draft = readSetup();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setError(null);

    try {
      await apiFetch("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: draft.name || "Learner",
          email,
          password,
          password_confirmation: password,
          role: "learner",
        }),
      });
      rememberReturn();
      await apiFetch("/api/v1/learner/profile", {
        method: "PATCH",
        body: JSON.stringify({
          display_name: draft.name,
          nickname: draft.nickname || null,
          class_level_id: draft.classLevelId,
        }),
      });
      router.push("/learn");
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The account could not be saved.");
      setBusy(false);
    }
  }

  return (
    <Screen className="pb-10">
      <h1 className="mt-6 text-center text-[1.7rem] font-extrabold text-purple">Save your profile</h1>
      <p className="mt-2 text-center font-bold text-navy/70">
        {draft.name ? `${draft.name}, add an email so this profile stays yours.` : "Add an email so this profile stays yours."}
      </p>
      <div className="mt-6 space-y-4">
        <div>
          <FieldLabel>Email address</FieldLabel>
          <TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
        </div>
        <div>
          <FieldLabel>Password</FieldLabel>
          <TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
        </div>
        {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}
        <p className="text-center text-sm font-extrabold">
          <Link href="/auth/login" className="text-purple">Already have an account? Sign in</Link>
        </p>
      </div>
      <div className="mt-8">
        <Button fullWidth disabled={busy} onClick={() => void save()}>
          {busy ? "Saving…" : "Start Learning"}
        </Button>
      </div>
    </Screen>
  );
}
