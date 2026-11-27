"use client";

import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";

type Row = { id: string; status: string; provider: string; question_count: number; failure_reason: string | null; created_at: string | null };

export default function AiQualityPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: Row[] }>("/api/v1/admin/ai/quality").then((response) => setRows(response.data)).catch(() => setError("Quality records could not be loaded."));
  }, []);

  if (error) return <ErrorState title="AI quality" message={error} />;
  if (!rows) return <Spinner label="Loading quality records…" />;

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">AI quality</h1>
      <p className="mt-1 font-bold text-navy/60">Answer keys are not included in this list.</p>
      <ul className="mt-4 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="rounded-[22px] bg-white px-4 py-3">
            <p className="font-extrabold capitalize">{row.status} · {row.question_count} questions</p>
            <p className="text-sm font-bold text-navy/55">{row.provider}{row.failure_reason ? ` · ${row.failure_reason}` : ""}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
