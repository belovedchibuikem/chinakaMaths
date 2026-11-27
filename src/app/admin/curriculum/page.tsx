"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Version = { id: string; label: string; status: string; source: string; is_official: boolean };

const actions: Record<string, { label: string; path: string }[]> = {
  draft: [{ label: "Submit", path: "submit" }],
  changes_requested: [{ label: "Submit", path: "submit" }],
  submitted_for_review: [{ label: "Approve", path: "approve" }, { label: "Request changes", path: "request-changes" }],
  approved: [{ label: "Publish", path: "publish" }],
  published: [{ label: "Retire", path: "retire" }],
};

export default function AdminCurriculumPage() {
  const [rows, setRows] = useState<Version[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    apiFetch<{ data: Version[] }>("/api/v1/admin/curricula")
      .then((response) => setRows(response.data))
      .catch(() => setError("Curricula could not be loaded."));
  }

  useEffect(load, []);

  async function act(id: string, path: string) {
    setError(null);
    try {
      await apiFetch(`/api/v1/admin/curricula/${id}/${path}`, { method: "POST" });
      load();
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "That curriculum step was rejected.");
    }
  }

  if (!rows && !error) return <Spinner label="Loading curricula…" />;

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">Curriculum</h1>
      <p className="mt-1 font-bold text-navy/60">Published content stays locked. Official status cannot be set from this screen.</p>
      {error ? <div className="mt-3"><ErrorState title="Curriculum" message={error} /></div> : null}
      <ul className="mt-4 space-y-3">
        {rows?.map((row) => (
          <li key={row.id} className="rounded-[22px] bg-white px-4 py-4">
            <p className="font-extrabold">{row.label}</p>
            <p className="text-sm font-bold capitalize text-navy/55">{row.status.replaceAll("_", " ")} · {row.source} · {row.is_official ? "official" : "unofficial"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(actions[row.status] ?? []).map((action) => (
                <Button key={action.path} variant="ghost" onClick={() => void act(row.id, action.path)}>{action.label}</Button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
