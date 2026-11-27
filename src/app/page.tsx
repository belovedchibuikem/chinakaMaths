"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Owl } from "@/components/brand/owl";
import { SplashScene } from "@/components/brand/cast";
import { currentAccount, homeFor, isReturning, rememberReturn } from "@/lib/api/auth";

export default function SplashPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    currentAccount({ redirectOn401: false })
      .then((account) => {
        rememberReturn();
        if (active) {
          router.replace(homeFor(account));
        }
      })
      .catch(() => {
        if (!active) {
          return;
        }
        if (isReturning()) {
          router.replace("/auth/login");
          return;
        }
        setReady(true);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const art = (
    <>
      <SplashScene />
      <div className="relative z-10 -mt-6 flex w-full max-w-lg flex-col items-center sm:-mt-10">
        <Owl className="h-36 w-36 drop-shadow-[0_18px_30px_rgba(46,20,120,0.28)] sm:h-52 sm:w-52" />
        <div className="relative -mt-6 w-full max-w-[280px] rounded-[40px] bg-white px-5 py-4 shadow-[0_16px_40px_rgba(46,36,88,0.16)] sm:-mt-8 sm:px-6">
          <p className="text-2xl font-extrabold leading-none tracking-tight sm:text-[1.85rem]">
            <span className="text-purple">ChinkaMaths</span>
            <span className="text-sunshine"> Steps</span>
          </p>
        </div>
        <p className="mt-5 max-w-sm text-xl font-extrabold leading-snug sm:text-[1.35rem]">Making Mathematics Easy to Learn!</p>
        <p className="mt-1 text-sm font-bold text-white/85">(Primary School)</p>
      </div>
    </>
  );

  if (!ready) {
    return (
      <main className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col items-center justify-center overflow-hidden px-4 text-center text-white sm:px-6">
        {art}
      </main>
    );
  }

  return (
    <Link
      href="/welcome"
      className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col items-center justify-center overflow-hidden px-4 text-center text-white sm:px-6"
    >
      {art}
    </Link>
  );
}
