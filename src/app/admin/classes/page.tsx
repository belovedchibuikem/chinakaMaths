"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";

type Level = { id: string; name: string; year_number: number; is_active: boolean };

export default function AdminClassesPage() {
  const [levels, setLevels] = useState<Level[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    apiFetch<{ data: Level[] }>("/api/v1/admin/classes")
      .then((response) => setLevels(response.data))
      .catch(() => setError("Classes could not be loaded."));
  }

  useEffect(load, []);

  async function toggle(level: Level) {
    await apiFetch(`/api/v1/admin/classes/${level.id}/${level.is_active ? "deactivate" : "activate"}`, { method: "POST" });
    load();
  }

  if (error) return <ErrorState title="Classes" message={error} />;
  if (!levels) return <Spinner label="Loading classes…" />;

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">Class management</h1>
      <p className="mt-1 font-bold text-navy/60">Primary levels. Turning one off hides it from new learners.</p>
      <ul className="mt-4 space-y-3">
        {levels.map((level) => (
          <li key={level.id} className="flex items-center justify-between rounded-[22px] bg-white px-4 py-3">
            <span>
              <span className="block font-extrabold">{level.name}</span>
              <span className="text-sm font-bold text-navy/50">{level.is_active ? "Active" : "Inactive"}</span>
            </span>
            <Button variant={level.is_active ? "ghost" : "primary"} onClick={() => void toggle(level)}>
              {level.is_active ? "Deactivate" : "Activate"}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
