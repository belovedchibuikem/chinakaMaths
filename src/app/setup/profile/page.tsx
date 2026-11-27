"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Chinedu } from "@/components/brand/cast";
import { FieldLabel, Screen } from "@/components/design/shell";
import { SetupSteps } from "@/components/design/setup-steps";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { readSetup, writeSetup } from "@/features/learner/setup";

export default function ProfileSetupPage() {
  const router = useRouter();
  const draft = readSetup();
  const [name, setName] = useState(draft.name);
  const [nickname, setNickname] = useState(draft.nickname);
  const [error, setError] = useState<string | null>(null);

  function continueSetup() {
    if (name.trim().length < 2) {
      setError("Enter the name you want on your profile.");
      return;
    }

    writeSetup({ ...readSetup(), name: name.trim(), nickname: nickname.trim() });
    router.push("/setup/class");
  }

  return (
    <Screen className="pb-10">
      <SetupSteps step={1} />
      <h1 className="text-center text-[1.85rem] font-extrabold leading-[1.15] text-purple">
        Let&apos;s Set Up
        <br />
        Your Learning Profile
      </h1>
      <div className="relative mx-auto mt-6 h-28 w-28">
        <span className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#F6C453] ring-4 ring-white">
          <Chinedu className="h-28 w-28" />
        </span>
        <span className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-purple text-sm text-white">✎</span>
      </div>
      <p className="mt-3 text-center text-sm font-extrabold text-purple">Choose an Avatar</p>
      <div className="mt-6 space-y-4">
        <div>
          <FieldLabel>Your Name</FieldLabel>
          <TextInput value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
        </div>
        <div>
          <FieldLabel>Nickname (Optional)</FieldLabel>
          <TextInput value={nickname} onChange={(event) => setNickname(event.target.value)} />
        </div>
        {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}
      </div>
      <div className="mt-auto pt-8">
        <Button fullWidth onClick={continueSetup}>
          Continue →
        </Button>
      </div>
    </Screen>
  );
}
