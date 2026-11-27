"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api/client";

type DonationAccount = {
  published: boolean;
  account_name: string | null;
  bank_name: string | null;
  account_number: string | null;
  note: string | null;
};

export function DonateAccount() {
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState<DonationAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (!next || account || error) return;
    try {
      setAccount(await apiFetch<DonationAccount>("/api/v1/donations/account"));
    } catch {
      setError("The donation account could not be loaded.");
    }
  }

  async function copyNumber() {
    if (!account?.account_number) return;
    await navigator.clipboard.writeText(account.account_number);
    setCopied(true);
  }

  return (
    <section className="rounded-[24px] bg-white shadow-[0_8px_24px_rgba(106,56,224,0.06)]">
      <button type="button" className="flex min-h-[4.5rem] w-full items-center gap-3 px-4 py-3 text-left" aria-expanded={open} onClick={() => void toggle()}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4D2] text-purple">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-navy">Donate and support the work</span>
          <span className="block text-sm font-bold text-navy/55">Learning stays free. Open this to see the account.</span>
        </span>
        <span aria-hidden className="text-xl font-bold text-navy/30">{open ? "⌃" : "›"}</span>
      </button>
      {open ? (
        <div className="border-t border-line px-4 py-4">
          {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}
          {!account && !error ? <p className="text-sm font-bold text-navy/60">Loading the account…</p> : null}
          {account && !account.published ? (
            <p className="text-sm font-bold leading-snug text-navy/70">The donation account has not been published yet. Learning stays open either way.</p>
          ) : null}
          {account?.published ? (
            <dl className="space-y-3 text-sm">
              <Detail label="Account name" value={account.account_name ?? ""} />
              <Detail label="Bank" value={account.bank_name ?? ""} />
              <div>
                <dt className="font-extrabold text-navy/50">Account number</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="font-extrabold tracking-wide text-navy">{account.account_number}</span>
                  <button type="button" className="rounded-full bg-purple-soft px-3 py-1 text-xs font-extrabold text-purple" onClick={() => void copyNumber()}>
                    {copied ? "Copied" : "Copy"}
                  </button>
                </dd>
              </div>
              {account.note ? <Detail label="How to pay" value={account.note} /> : null}
              <p className="font-bold leading-snug text-navy/60">Transfer the amount you choose. This screen does not collect the payment.</p>
            </dl>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-extrabold text-navy/50">{label}</dt>
      <dd className="mt-1 font-extrabold text-navy">{value}</dd>
    </div>
  );
}
