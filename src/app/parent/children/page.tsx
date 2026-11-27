"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FieldLabel, Screen, TopBar } from "@/components/design/shell";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Spinner } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Child = { id: string; status: string; learner_id: string; display_name: string | null };

export default function ChildrenPage() {
  return (
    <AccountGate role="parent">
      {() => <Children />}
    </AccountGate>
  );
}

function Children() {
  const [children, setChildren] = useState<Child[] | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    return apiFetch<{ data: Child[] }>("/api/v1/parent/children")
      .then((response) => setChildren(response.data))
      .catch(() => setError("Children could not be loaded."));
  }

  useEffect(() => {
    void load();
  }, []);

  async function requestLink() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch("/api/v1/parent/children/link-requests", {
        method: "POST",
        body: JSON.stringify({ learner_email: email }),
      });
      setEmail("");
      setNotice("Link request sent. The learner accepts it from their account.");
      await load();
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The link could not be requested.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <TopBar title="My Children" backHref="/parent" />
      <div className="rounded-[24px] bg-white p-4">
        <FieldLabel>Link a child</FieldLabel>
        <TextInput type="email" value={email} placeholder="Learner email" onChange={(event) => setEmail(event.target.value)} />
        <Button className="mt-3" fullWidth disabled={busy || email.trim() === ""} onClick={() => void requestLink()}>
          {busy ? "Sending…" : "Send link request"}
        </Button>
        {notice ? <p className="mt-2 text-sm font-bold text-mint">{notice}</p> : null}
        {error ? <p className="mt-2 text-sm font-bold text-coral">{error}</p> : null}
      </div>
      {!children ? <div className="mt-4"><Spinner label="Loading children…" /></div> : null}
      {children && children.length === 0 ? <div className="mt-4"><EmptyState title="No children linked">Send a request with the learner&apos;s email.</EmptyState></div> : null}
      <ul className="mt-4 space-y-3">
        {children?.map((child) => (
          <li key={child.id}>
            <Link href={child.status === "verified" ? `/parent/children/${child.learner_id}` : "/parent/children"} className="flex items-center justify-between rounded-[24px] bg-white px-4 py-4">
              <span>
                <span className="block font-extrabold text-purple">{child.display_name ?? "Learner"}</span>
                <span className="text-sm font-bold capitalize text-navy/60">{child.status.replaceAll("_", " ")}</span>
              </span>
              <span>›</span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
