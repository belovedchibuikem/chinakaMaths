"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function Dialog({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="w-[min(100%,28rem)] rounded-3xl border border-line bg-white p-6 text-navy backdrop:bg-navy/40"
      onClose={onClose}
    >
      <h2 id={titleId} className="text-xl font-extrabold">
        {title}
      </h2>
      <div className="mt-3 text-base font-semibold">{children}</div>
      <div className="mt-5">
        <Button onClick={onClose}>Close</Button>
      </div>
    </dialog>
  );
}
