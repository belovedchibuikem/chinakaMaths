"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import { ErrorState } from "@/components/ui/states";
import { Spinner } from "@/components/ui/progress";

type Overview = {
  learners: number;
  parents: number;
  teachers: number;
  administrators: number;
  published_curricula: number;
  practice_ready: number;
  practice_failed: number;
};

export default function AdminHomePage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Overview>("/api/v1/admin/reports/overview")
      .then(setOverview)
      .catch(() => setError("The overview could not be loaded."));
  }, []);

  if (error) return <ErrorState title="Dashboard" message={error} />;
  if (!overview) return <Spinner label="Loading the dashboard…" />;

  const cards = [
    ["Learners", overview.learners],
    ["Parents", overview.parents],
    ["Teachers", overview.teachers],
    ["Administrators", overview.administrators],
    ["Published curricula", overview.published_curricula],
    ["Practice ready", overview.practice_ready],
    ["Practice failed", overview.practice_failed],
  ] as const;

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">Dashboard</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-[24px] bg-white p-4 shadow-sm">
            <p className="text-3xl font-extrabold text-purple">{value}</p>
            <p className="font-bold text-navy/70">{label}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
