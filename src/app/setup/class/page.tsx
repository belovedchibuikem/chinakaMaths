"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Screen } from "@/components/design/shell";
import { SetupSteps } from "@/components/design/setup-steps";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { apiFetch } from "@/lib/api/client";
import { readSetup, writeSetup } from "@/features/learner/setup";
import { currentAccount } from "@/lib/api/auth";

type ClassLevel = { id: string; name: string; year_number: number };
type Subject = { id: string; name: string };

export default function ClassSetupPage() {
  const router = useRouter();
  const [levels, setLevels] = useState<ClassLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [levelId, setLevelId] = useState<string | null>(readSetup().classLevelId ?? null);
  const [subjectId, setSubjectId] = useState<string | null>(readSetup().subjectId ?? null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: ClassLevel[] }>("/api/v1/classes/available")
      .then((response) => {
        setLevels(response.data);
        const primary3 = response.data.find((level) => level.year_number === 3) ?? response.data[0];
        if (primary3 && !levelId) {
          setLevelId(primary3.id);
        }
      })
      .catch(() => setError("Class levels could not be loaded."))
      .finally(() => setLoading(false));
  }, [levelId]);

  useEffect(() => {
    if (!levelId) {
      return;
    }

    apiFetch<{ data: Subject[] }>(`/api/v1/classes/${levelId}/subjects`)
      .then((response) => {
        setSubjects(response.data);
        const maths = response.data.find((subject) => subject.name.toLowerCase().includes("math")) ?? response.data[0];
        if (maths) {
          setSubjectId(maths.id);
        }
      })
      .catch(() => setError("Subjects could not be loaded."));
  }, [levelId]);

  async function start() {
    const level = levels.find((item) => item.id === levelId);
    const subject = subjects.find((item) => item.id === subjectId);
    if (!level || !subject) {
      setError("Choose a class and a subject.");
      return;
    }

    writeSetup({
      ...readSetup(),
      classLevelId: level.id,
      classLevelName: level.name,
      subjectId: subject.id,
      subjectName: subject.name,
    });

    try {
      await currentAccount();
    } catch {
      router.push("/setup/account");
      return;
    }

    try {
      await apiFetch("/api/v1/learner/profile", {
        method: "PATCH",
        body: JSON.stringify({
          display_name: readSetup().name,
          nickname: readSetup().nickname || null,
          class_level_id: level.id,
        }),
      });
      router.push("/learn");
    } catch {
      setError("Your class could not be saved.");
    }
  }

  return (
    <Screen className="pb-10">
      <SetupSteps step={2} />
      <h1 className="text-center text-[1.75rem] font-extrabold leading-[1.15] text-purple">
        Choose Your Class
        <br />
        and Subject
      </h1>
      {loading ? <div className="mt-8"><Spinner label="Loading classes…" /></div> : null}
      {error ? <div className="mt-4"><ErrorState title="Setup" message={error} /></div> : null}
      <p className="mt-6 text-sm font-extrabold text-navy/70">Select Class (Primary)</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {levels.map((level) => {
          const selected = level.id === levelId;
          return (
            <button
              key={level.id}
              type="button"
              onClick={() => setLevelId(level.id)}
              className={`min-h-12 rounded-2xl text-sm font-extrabold ${
                selected ? "bg-purple text-white" : "bg-white text-navy ring-1 ring-line"
              }`}
            >
              {level.name}
              {selected ? " ✓" : ""}
            </button>
          );
        })}
      </div>
      <p className="mt-6 text-sm font-extrabold text-navy/70">Select Subject</p>
      <div className="mt-3 space-y-3">
        {subjects.map((subject) => {
          const selected = subject.id === subjectId;
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => setSubjectId(subject.id)}
              className={`flex min-h-[72px] w-full items-center justify-between rounded-[24px] px-4 text-left text-lg font-extrabold ${
                selected ? "bg-purple text-white" : "bg-white text-navy ring-1 ring-line"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={`grid h-9 w-9 grid-cols-2 gap-0.5 rounded-xl p-1.5 ${selected ? "bg-white/20" : "bg-purple-soft"}`}>
                  <span className={`rounded-sm ${selected ? "bg-white" : "bg-purple"}`} />
                  <span className={`rounded-sm ${selected ? "bg-white" : "bg-purple"}`} />
                  <span className={`rounded-sm ${selected ? "bg-white" : "bg-purple"}`} />
                  <span className={`rounded-sm ${selected ? "bg-white" : "bg-purple"}`} />
                </span>
                {subject.name}
              </span>
              <span>{selected ? "✓" : ""}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-auto pt-8">
        <Button fullWidth onClick={() => void start()}>
          Start Learning
        </Button>
      </div>
    </Screen>
  );
}
