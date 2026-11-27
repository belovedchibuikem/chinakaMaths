"use client";

import { useEffect, useRef, useState } from "react";

type InstallChoice = {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaInstallPrompt() {
  const [choice, setChoice] = useState<InstallChoice | null>(null);
  const [guide, setGuide] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const prompted = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches || window.sessionStorage.getItem("chinka-install-dismissed") === "1") {
      return;
    }

    function onReady(event: Event) {
      event.preventDefault();
      prompted.current = true;
      setChoice(event as Event & InstallChoice);
      setGuide(null);
      setOpen(true);
    }

    window.addEventListener("beforeinstallprompt", onReady);
    const apple = /iphone|ipad|ipod/i.test(window.navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const mobile = window.matchMedia("(max-width: 900px)").matches || navigator.maxTouchPoints > 0;
    const timer = window.setTimeout(() => {
      if (prompted.current || window.matchMedia("(display-mode: standalone)").matches) {
        return;
      }
      if (apple) {
        setGuide("Tap the Share button, then choose Add to Home Screen.");
      } else if (mobile) {
        setGuide("Open the browser menu and choose Install app, or Add to Home screen.");
      } else {
        return;
      }
      setOpen(true);
    }, 1200);

    return () => {
      window.removeEventListener("beforeinstallprompt", onReady);
      window.clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    window.sessionStorage.setItem("chinka-install-dismissed", "1");
    setOpen(false);
  }

  async function install() {
    if (!choice) {
      return;
    }
    await choice.prompt();
    const result = await choice.userChoice;
    if (result.outcome === "accepted") {
      setOpen(false);
      return;
    }
    dismiss();
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-navy/45 p-4 sm:items-center">
      <section role="dialog" aria-labelledby="install-title" className="w-full max-w-md rounded-[28px] bg-white p-5 text-navy shadow-[0_20px_50px_rgba(46,36,88,0.28)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-purple">Install</p>
        <h2 id="install-title" className="mt-1 text-2xl font-extrabold text-purple">Add ChinkaMathsSteps</h2>
        <p className="mt-2 text-sm font-bold leading-snug text-navy/70">
          {guide ?? "Install it on this device so it opens like an app, even from your home screen."}
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {choice ? (
            <button type="button" onClick={() => void install()} className="min-h-12 rounded-full bg-purple font-extrabold text-white">
              Install
            </button>
          ) : null}
          <button type="button" onClick={dismiss} className="min-h-12 rounded-full bg-purple-soft font-extrabold text-purple">
            Not now
          </button>
        </div>
      </section>
    </div>
  );
}
