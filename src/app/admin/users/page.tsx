"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Person = { id: string; name: string; email: string; role: string; status: string };

export default function AdminUsersPage() {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    apiFetch<{ data: Person[] }>("/api/v1/admin/users").then((response) => setPeople(response.data)).catch(() => setError("Users could not be loaded."));
  }

  useEffect(load, []);

  async function act(person: Person, action: "approve" | "suspend") {
    setError(null);
    try {
      await apiFetch(`/api/v1/admin/users/${person.id}/${action}`, { method: "POST" });
      load();
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "That account could not be updated.");
    }
  }

  if (!people && !error) return <Spinner label="Loading users…" />;

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">Users</h1>
      {error ? <div className="mt-3"><ErrorState title="Users" message={error} /></div> : null}
      <ul className="mt-4 space-y-3">
        {people?.map((person) => (
          <li key={person.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-white px-4 py-3">
            <span>
              <span className="block font-extrabold">{person.name}</span>
              <span className="text-sm font-bold text-navy/55">{person.email} · {person.role} · {person.status.replaceAll("_", " ")}</span>
            </span>
            <span className="flex gap-2">
              {person.role === "teacher" && person.status === "pending_approval" ? <Button onClick={() => void act(person, "approve")}>Approve</Button> : null}
              {person.status !== "suspended" ? <Button variant="ghost" onClick={() => void act(person, "suspend")}>Suspend</Button> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
