"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Spinner } from "@/components/ui/progress";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Campaign = { id: string; name: string; summary: string };
type DonationAccount = {
  donation_account_name: string | null;
  donation_bank_name: string | null;
  donation_account_number: string | null;
  donation_note: string | null;
};

export default function AdminDonationsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [account, setAccount] = useState<DonationAccount | null>(null);
  const [saved, setSaved] = useState(false);

  function load() {
    apiFetch<{ data: Campaign[] }>("/api/v1/donations/campaigns")
      .then((response) => setCampaigns(response.data))
      .catch(() => setNotice("Donation campaigns could not be loaded."));
  }

  useEffect(() => {
    load();
    apiFetch<DonationAccount>("/api/v1/admin/settings").then(setAccount).catch(() => setNotice("The donation account could not be loaded."));
  }, []);

  async function saveAccount() {
    if (!account) return;
    setNotice(null);
    setSaved(false);
    try {
      const next = await apiFetch<DonationAccount>("/api/v1/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          donation_account_name: account.donation_account_name || null,
          donation_bank_name: account.donation_bank_name || null,
          donation_account_number: account.donation_account_number || null,
          donation_note: account.donation_note || null,
        }),
      });
      setAccount(next);
      setSaved(true);
    } catch (reason) {
      setNotice(reason instanceof ApiRequestError ? reason.message : "The account could not be saved.");
    }
  }

  async function createCampaign() {
    setNotice(null);
    try {
      await apiFetch("/api/v1/admin/donations/campaigns", { method: "POST", body: JSON.stringify({ name, summary }) });
      setName("");
      setSummary("");
      load();
    } catch (reason) {
      setNotice(reason instanceof ApiRequestError ? reason.message : "The campaign could not be created.");
    }
  }

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-purple">Donations</h1>
      <p className="mt-1 font-bold text-navy/60">Publish the bank account learners and parents see when they open Donate and support. Checkout still does not collect a payment, and learning is never gated.</p>
      {account ? (
        <div className="mt-4 space-y-3 rounded-[24px] bg-white p-4">
          <h2 className="font-extrabold">Donation account</h2>
          <TextInput value={account.donation_account_name ?? ""} placeholder="Account name" onChange={(event) => setAccount({ ...account, donation_account_name: event.target.value })} />
          <TextInput value={account.donation_bank_name ?? ""} placeholder="Bank name" onChange={(event) => setAccount({ ...account, donation_bank_name: event.target.value })} />
          <TextInput value={account.donation_account_number ?? ""} placeholder="Account number" inputMode="numeric" onChange={(event) => setAccount({ ...account, donation_account_number: event.target.value })} />
          <TextInput value={account.donation_note ?? ""} placeholder="How to pay, optional" onChange={(event) => setAccount({ ...account, donation_note: event.target.value })} />
          <Button onClick={() => void saveAccount()}>Save account</Button>
          {saved ? <p className="text-sm font-bold text-mint">The account is ready to show.</p> : null}
        </div>
      ) : null}
      <div className="mt-4 space-y-3 rounded-[24px] bg-white p-4">
        <TextInput value={name} placeholder="Campaign name" onChange={(event) => setName(event.target.value)} />
        <TextInput value={summary} placeholder="What the campaign supports" onChange={(event) => setSummary(event.target.value)} />
        <Button disabled={!name || !summary} onClick={() => void createCampaign()}>Create campaign</Button>
        {notice ? <p className="text-sm font-bold text-coral">{notice}</p> : null}
      </div>
      {!campaigns ? <div className="mt-4"><Spinner label="Loading campaigns…" /></div> : null}
      <ul className="mt-4 space-y-2">
        {campaigns?.map((campaign) => (
          <li key={campaign.id} className="rounded-[22px] bg-white px-4 py-3">
            <p className="font-extrabold">{campaign.name}</p>
            <p className="text-sm font-bold text-navy/60">{campaign.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
