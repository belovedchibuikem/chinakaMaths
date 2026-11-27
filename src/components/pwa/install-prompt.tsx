"use client";

import { useEffect, useRef, useState } from "react";

export function PwaInstallPrompt() {
  const [guide, setGuide] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const prompted = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches || window.sessionStorage.getItem("chinka-install-dismissed") === "1") {
      return;
    }

    function onReady() {
      prompted.current = true;
    }

    window.addEventListener("beforeinstallprompt", onReady);
    const apple = /iphone|ipad|ipod/i.test(window.navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 0);
    const timer = window.setTimeout(() => {
      if (prompted.current || window.matchMedia("(display-mode: standalone)").matches || !apple) {
        return;
      }
      setGuide("Tap the Share button, then choose Add to Home Screen.");
      setOpen(true);
    }, 1200);

    return () => {
      window.removeEventListener("beforeinstallprompt", onReady);
      window.clearTimeout(timer);
    };
  }, []);

  if (!open || !guide) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-navy/45 p-4 sm:items-center">
      <section role="dialog" aria-labelledby="install-title" className="w-full max-w-md rounded-[28px] bg-white p-5 text-navy shadow-[0_20px_50px_rgba(46,36,88,0.28)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-purple">Install</p>
        <h2 id="install-title" className="mt-1 text-2xl font-extrabold text-purple">Add ChinkaMathsSteps</h2>
        <p className="mt-2 text-sm font-bold leading-snug text-navy/70">{guide}</p>
        <button
          type="button"
          onClick={() => {
            window.sessionStorage.setItem("chinka-install-dismissed", "1");
            setOpen(false);
          }}
          className="mt-4 min-h-12 w-full rounded-full bg-purple font-extrabold text-white"
        >
          Not now
        </button>
      </section>
    </div>
  );
}
