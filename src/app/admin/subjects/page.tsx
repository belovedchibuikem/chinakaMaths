"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Subject = { id: string; name: string; slug: string; is_active: boolean };

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    apiFetch<{ data: Subject[] }>("/api/v1/admin/subjects")
      .then((response) => setSubjects(response.data))
      .catch(() => setError("Subjects could not be loaded."));
  }

  useEffect(load, []);

  async function createSubject() {
    setError(null);
    try {
      await apiFetch("/api/v1/admin/subjects", { method: "POST", body: JSON.stringify({ name, slug, is_active: true }) });
      setName("");
      setSlug("");
      load();
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The subject could not be created.");
    }
  }

  if (!subjects && !error) return <Spinner label="Loading subjects…" />;

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">Subject management</h1>
      {error ? <div className="mt-3"><ErrorState title="Subjects" message={error} /></div> : null}
      <div className="mt-4 grid gap-3 rounded-[24px] bg-white p-4 sm:grid-cols-3">
        <TextInput value={name} placeholder="Name" onChange={(event) => setName(event.target.value)} />
        <TextInput value={slug} placeholder="slug" onChange={(event) => setSlug(event.target.value)} />
        <Button disabled={!name || !slug} onClick={() => void createSubject()}>Add subject</Button>
      </div>
      <ul className="mt-4 space-y-2">
        {subjects?.map((subject) => (
          <li key={subject.id} className="rounded-[22px] bg-white px-4 py-3 font-extrabold">
            {subject.name} <span className="text-sm font-bold text-navy/50">{subject.slug}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
