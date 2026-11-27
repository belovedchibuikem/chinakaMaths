"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";

type Settings = { provider: string; prompt_version: string; max_questions: number; enabled: boolean };

export default function AiSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<Settings>("/api/v1/admin/ai-settings").then(setSettings).catch(() => setError("AI settings could not be loaded."));
  }, []);

  async function save() {
    if (!settings) return;
    setSaved(false);
    const next = await apiFetch<Settings>("/api/v1/admin/ai-settings", {
      method: "PUT",
      body: JSON.stringify({ enabled: settings.enabled, max_questions: settings.max_questions }),
    });
    setSettings(next);
    setSaved(true);
  }

  if (error) return <ErrorState title="AI settings" message={error} />;
  if (!settings) return <Spinner label="Loading AI settings…" />;

  return (
    <section className="max-w-xl">
      <h1 className="text-3xl font-extrabold text-purple">AI settings</h1>
      <p className="mt-1 font-bold text-navy/60">The checker is {settings.provider} / {settings.prompt_version}. An API key cannot be stored here.</p>
      <label className="mt-4 flex items-center justify-between rounded-[22px] bg-white px-4 py-4 font-extrabold">
        Generation enabled
        <input type="checkbox" checked={settings.enabled} onChange={(event) => setSettings({ ...settings, enabled: event.target.checked })} />
      </label>
      <label className="mt-3 block rounded-[22px] bg-white px-4 py-4 font-extrabold">
        Maximum questions
        <input className="mt-2 block w-full rounded-2xl border border-line px-3 py-2" type="number" min={1} max={10} value={settings.max_questions} onChange={(event) => setSettings({ ...settings, max_questions: Number(event.target.value) })} />
      </label>
      <Button className="mt-4" onClick={() => void save()}>Save</Button>
      {saved ? <p className="mt-2 text-sm font-bold text-mint">Saved.</p> : null}
    </section>
  );
}
