import Link from "next/link";
import { Owl } from "@/components/brand/owl";
import { SplashScene } from "@/components/brand/cast";

export default function SplashPage() {
  return (
    <Link
      href="/welcome"
      className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col items-center justify-center overflow-hidden px-6 text-center text-white"
    >
      <SplashScene />
      <div className="relative z-10 -mt-10 flex flex-col items-center">
        <Owl className="h-52 w-52 drop-shadow-[0_18px_30px_rgba(46,20,120,0.28)]" />
        <div className="relative -mt-8 max-w-[280px] rounded-[40px] bg-white px-6 py-4 shadow-[0_16px_40px_rgba(46,36,88,0.16)]">
          <p className="text-[1.85rem] font-extrabold leading-none tracking-tight">
            <span className="text-purple">ChinkaMaths</span>
            <span className="text-sunshine"> Steps</span>
          </p>
        </div>
        <p className="mt-5 text-[1.35rem] font-extrabold leading-snug">Making Mathematics Easy to Learn!</p>
        <p className="mt-1 text-sm font-bold text-white/85">(Primary School)</p>
      </div>
    </Link>
  );
}
