"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";

type Settings = { support_email: string | null; maintenance_mode: boolean };

export default function PlatformSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<Settings>("/api/v1/admin/settings").then(setSettings).catch(() => setError("Platform settings could not be loaded."));
  }, []);

  async function save() {
    if (!settings) return;
    const next = await apiFetch<Settings>("/api/v1/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ support_email: settings.support_email, maintenance_mode: settings.maintenance_mode }),
    });
    setSettings(next);
    setSaved(true);
  }

  if (error) return <ErrorState title="Platform settings" message={error} />;
  if (!settings) return <Spinner label="Loading settings…" />;

  return (
    <section className="max-w-xl">
      <h1 className="text-3xl font-extrabold text-purple">Platform settings</h1>
      <label className="mt-4 block font-extrabold">
        Support email
        <TextInput className="mt-2" value={settings.support_email ?? ""} onChange={(event) => setSettings({ ...settings, support_email: event.target.value })} />
      </label>
      <label className="mt-4 flex items-center justify-between rounded-[22px] bg-white px-4 py-4 font-extrabold">
        Maintenance mode
        <input type="checkbox" checked={settings.maintenance_mode} onChange={(event) => setSettings({ ...settings, maintenance_mode: event.target.checked })} />
      </label>
      <Button className="mt-4" onClick={() => void save()}>Save changes</Button>
      {saved ? <p className="mt-2 text-sm font-bold text-mint">Saved.</p> : null}
    </section>
  );
}
