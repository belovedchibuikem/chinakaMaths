"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Owl } from "@/components/brand/owl";
import { Screen, SoftCard } from "@/components/design/shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Choice = { label: string; value: string };
type Question = {
  id: string;
  position: number;
  prompt: string;
  choices: Choice[];
  answered: boolean;
  is_correct: boolean | null;
};
type Session = {
  id: string;
  status: string;
  question_count: number;
  correct_count: number;
  questions: Question[];
};

type Phase = "loading" | "question" | "hint" | "incorrect" | "explanation" | "correct" | "result";

export default function PracticeSessionPage() {
  return (
    <AccountGate role="learner">
      {() => <SessionFlow />}
    </AccountGate>
  );
}

function SessionFlow() {
  const params = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [hintIndex, setHintIndex] = useState(0);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<Session>(`/api/v1/practice/sessions/${params.sessionId}`)
      .then((next) => {
        if (!active) return;
        setSession(next);
        const firstOpen = next.questions.findIndex((question) => !question.answered);
        setIndex(firstOpen === -1 ? 0 : firstOpen);
        setPhase(next.status === "completed" || firstOpen === -1 ? "result" : "question");
      })
      .catch(() => {
        if (active) {
          setError("This practice session could not be loaded.");
          setPhase("question");
        }
      });
    return () => {
      active = false;
    };
  }, [params.sessionId]);

  const question = session?.questions[index];

  async function submit(value: string) {
    if (!session || !question) return;
    setBusy(true);
    setSelected(value);
    setError(null);
    try {
      const result = await apiFetch<{ is_correct: boolean }>(
        `/api/v1/practice/sessions/${session.id}/questions/${question.id}/answers`,
        { method: "POST", body: JSON.stringify({ response: value }) },
      );
      const next = await apiFetch<Session>(`/api/v1/practice/sessions/${session.id}`);
      setSession(next);
      setPhase(result.is_correct ? "correct" : "incorrect");
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "That answer could not be checked.");
    } finally {
      setBusy(false);
    }
  }

  async function loadHint() {
    if (!session || !question) return;
    setBusy(true);
    try {
      const response = await apiFetch<{ hint: string }>(
        `/api/v1/practice/sessions/${session.id}/questions/${question.id}/hints`,
        { method: "POST" },
      );
      setHint(response.hint);
      setHintIndex(0);
      setPhase("hint");
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "A hint is not available.");
    } finally {
      setBusy(false);
    }
  }

  async function loadExplanation() {
    if (!session || !question) return;
    setBusy(true);
    try {
      const response = await apiFetch<{ steps: string[] }>(
        `/api/v1/practice/sessions/${session.id}/questions/${question.id}/explanation`,
      );
      setSteps(response.steps ?? []);
      setPhase("explanation");
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The explanation is not available yet.");
    } finally {
      setBusy(false);
    }
  }

  function nextQuestion() {
    if (!session) return;
    const upcoming = session.questions.findIndex((item, itemIndex) => itemIndex > index && !item.answered);
    if (upcoming === -1) {
      void finish();
      return;
    }
    setIndex(upcoming);
    setSelected(null);
    setHint(null);
    setSteps([]);
    setPhase("question");
  }

  async function finish() {
    if (!session) return;
    setBusy(true);
    try {
      if (session.status !== "completed") {
        const next = await apiFetch<Session>(`/api/v1/practice/sessions/${session.id}/complete`, { method: "POST" });
        setSession(next);
      }
      setPhase("result");
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The session could not be finished.");
    } finally {
      setBusy(false);
    }
  }

  if (error && !session) {
    return (
      <Screen>
        <ErrorState title="Practice" message={error} />
      </Screen>
    );
  }

  if (phase === "loading" || !session || !question) {
    return (
      <Screen className="items-center justify-center text-center">
        <Owl className="h-40 w-40" />
        <h1 className="mt-4 text-2xl font-extrabold text-purple">Creating Your Practice Session...</h1>
        <ul className="mt-4 space-y-2 text-left text-sm font-extrabold">
          {["Analysing your learning...", "Generating questions...", "Checking answers...", "Preparing your session..."].map((line) => (
            <li key={line} className="flex items-center gap-2">
              <span className="text-mint">✓</span>
              {line}
            </li>
          ))}
        </ul>
        <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-white">
          <div className="h-full w-3/4 rounded-full bg-purple" />
        </div>
      </Screen>
    );
  }

  if (phase === "result") {
    const incorrect = session.question_count - session.correct_count;
    const accuracy = session.question_count === 0 ? 0 : Math.round((session.correct_count / session.question_count) * 100);
    return (
      <Screen className="items-center text-center">
        <Owl className="h-36 w-36" />
        <p className="mt-2 rounded-full bg-sunshine px-4 py-1 text-lg font-extrabold text-navy">Great Job!</p>
        <p className="mt-2 font-bold text-navy/70">You completed the practice session.</p>
        <div className="mt-4 flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-mint bg-white text-center">
          <div>
            <p className="text-3xl font-extrabold text-purple">
              {session.correct_count}/{session.question_count}
            </p>
            <p className="text-sm font-extrabold text-mint">{accuracy}%</p>
          </div>
        </div>
        <SoftCard className="mt-4 w-full text-left">
          <h2 className="font-extrabold text-purple">Performance Summary</h2>
          <ul className="mt-3 space-y-2 text-sm font-extrabold">
            <li className="flex justify-between"><span className="text-mint">Correct answers</span><span>{session.correct_count}</span></li>
            <li className="flex justify-between"><span className="text-coral">Incorrect answers</span><span>{incorrect}</span></li>
          </ul>
        </SoftCard>
        <p className="mt-4 font-extrabold text-purple">What&apos;s Next?</p>
        <p className="text-sm font-bold text-navy/70">Keep practising this topic, or look at your progress.</p>
        <div className="mt-4 grid w-full grid-cols-2 gap-3">
          <ButtonLink href="/learn/progress" variant="ghost">Review progress</ButtonLink>
          <ButtonLink href="/learn">Continue Learning</ButtonLink>
        </div>
      </Screen>
    );
  }

  const progress = Math.round(((question.position - 1) / session.question_count) * 100);
  const showChoices = phase === "question" || phase === "hint" || phase === "incorrect";
  const equation = selected ? equationFrom(question.prompt, selected) : null;
  const readAloud = () => window.speechSynthesis?.speak(new SpeechSynthesisUtterance(question.prompt));

  return (
    <Screen>
      <header className="mb-3 flex items-center gap-3">
        <Link href="/learn/topics" aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-extrabold text-purple">←</Link>
        <div className="flex-1">
          <p className="text-center text-sm font-extrabold text-purple">{phase === "explanation" ? "Explanation" : "Practice"}</p>
          {phase === "explanation" ? null : <p className="text-center text-xs font-bold text-navy/60">Question {question.position} of {session.question_count}</p>}
        </div>
        <button type="button" aria-label="Read the question" className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-soft text-purple" onClick={readAloud}>
          <SpeakerIcon />
        </button>
      </header>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-mint" style={{ width: `${progress}%` }} />
      </div>
      {error ? <p className="mb-3 text-sm font-bold text-coral">{error}</p> : null}
      {phase === "explanation" ? (
        <SoftCard>
          <h2 className="text-lg font-extrabold text-purple">How to Solve It</h2>
          <ol className="mt-3 space-y-3">
            {steps.map((step, stepIndex) => (
              <li key={step} className="flex gap-3 text-sm font-bold leading-snug">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple text-xs text-white">{stepIndex + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          {equation ? <p className="mt-4 rounded-3xl bg-[#E7F8EE] px-4 py-3 text-center text-2xl font-extrabold text-[#1F8A4C]">{equation}</p> : null}
          <Owl className="mx-auto mt-3 h-24 w-24" />
          <Button className="mt-3" fullWidth onClick={nextQuestion}>{busy ? "Please wait…" : "Next Question"}</Button>
        </SoftCard>
      ) : (
        <SoftCard>
          <QuestionPicture prompt={question.prompt} />
          <p className="break-words text-center text-[17px] font-extrabold leading-snug sm:text-xl">{question.prompt}</p>
          {phase === "hint" && hint ? <HintCard hint={hint} index={hintIndex} onIndex={setHintIndex} onClose={() => setPhase("question")} /> : null}
          {showChoices ? (
            <ul className="mt-4 space-y-3">
              {question.choices.map((choice) => {
                const active = selected === choice.value;
                const wrong = phase === "incorrect" && active;
                return (
                  <li key={choice.label}>
                    <button
                      type="button"
                      disabled={busy || question.answered}
                      onClick={() => void submit(choice.value)}
                      className={`flex min-h-14 w-full items-center gap-3 rounded-[22px] px-4 text-left font-extrabold ${
                        wrong ? "bg-[#FFE4EA] text-coral" : active ? "bg-purple text-white" : "bg-purple-soft text-navy"
                      }`}
                    >
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${wrong ? "bg-white text-coral" : "bg-white text-purple"}`}>{choice.label}</span>
                      <span className="min-w-0 flex-1 break-words">{choice.value}</span>
                      {wrong ? <span aria-hidden>×</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {phase === "incorrect" ? (
            <div className="mt-4 rounded-[28px] bg-[#FFE4EA] p-4">
              <div className="flex items-start gap-3">
                <Owl className="h-16 w-16 shrink-0" />
                <div>
                  <p className="font-extrabold text-coral">Not quite!</p>
                  <p className="mt-1 text-sm font-bold">That&apos;s a good try. Let&apos;s think about it again. You can look at the choices again, or see how it is solved.</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button variant="ghost" onClick={() => setPhase("question")}>Try Again</Button>
                <Button onClick={() => void loadExplanation()}>See Explanation</Button>
              </div>
            </div>
          ) : null}
          {phase === "correct" ? (
            <div className="mt-4 text-center">
              <Owl className="mx-auto h-28 w-28" />
              <p className="text-xl font-extrabold text-purple">Excellent! You got it right!</p>
              {equation ? <p className="mt-3 rounded-3xl bg-[#E7F8EE] px-4 py-3 text-2xl font-extrabold text-[#1F8A4C]">{equation}</p> : null}
              <Button className="mt-4" fullWidth onClick={nextQuestion}>Next Question</Button>
              <Button className="mt-2" fullWidth variant="ghost" onClick={() => void loadExplanation()}>Review Explanation</Button>
            </div>
          ) : null}
        </SoftCard>
      )}
      {phase === "question" ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button variant="ghost" disabled={busy} onClick={() => void loadHint()}>Hint</Button>
          <Button variant="ghost" onClick={readAloud}>Read</Button>
          <ButtonLink href="/learn/topics" variant="ghost">Topics</ButtonLink>
        </div>
      ) : null}
    </Screen>
  );
}

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4V9zm12.5 3a3.5 3.5 0 0 0-1.8-3.1v6.2A3.5 3.5 0 0 0 16.5 12z" />
    </svg>
  );
}

function HintCard({ hint, index, onIndex, onClose }: { hint: string; index: number; onIndex: (value: number) => void; onClose: () => void }) {
  const parts = hint.split("\n").map((part) => part.trim()).filter(Boolean);
  const safeIndex = Math.min(index, Math.max(parts.length - 1, 0));

  return (
    <div className="mt-4 rounded-[28px] bg-[#FFF4D0] p-4">
      <div className="flex items-center justify-between">
        <p className="font-extrabold text-purple">Hint {safeIndex + 1} of {parts.length}</p>
        <button type="button" aria-label="Close hint" className="font-extrabold" onClick={onClose}>×</button>
      </div>
      <p className="mt-2 font-bold">{parts[safeIndex]}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={() => onIndex(Math.max(0, safeIndex - 1))}>Previous</Button>
        <Button onClick={() => onIndex(Math.min(parts.length - 1, safeIndex + 1))}>Next Hint</Button>
      </div>
    </div>
  );
}

function QuestionPicture({ prompt }: { prompt: string }) {
  const picture = pictureFrom(prompt);
  if (!picture) return null;

  if (picture.kind === "groups") {
    if (picture.groups > 8) {
      return (
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2" aria-hidden>
          <NumberChip value={picture.groups} />
          <span className="text-sm font-extrabold text-purple">groups of</span>
          <NumberDots count={picture.each} labelled={false} />
        </div>
      );
    }

    return (
      <div className="mb-3 flex flex-wrap justify-center gap-2" aria-hidden>
        {Array.from({ length: picture.groups }, (_, group) => (
          <NumberDots key={group} count={picture.each} labelled={false} />
        ))}
      </div>
    );
  }

  if (picture.kind === "chips") {
    return (
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2" aria-hidden>
        {picture.parts.map((part, index) => (
          part === "+" || part === "×" || part === "÷" || part === "or" ? (
            <span key={`${index}-${part}`} className="text-lg font-extrabold text-purple">{part}</span>
          ) : (
            <NumberChip key={`${index}-${part}`} value={part} />
          )
        ))}
      </div>
    );
  }

  if (picture.kind === "sequence") {
    return (
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2" aria-hidden>
        {picture.numbers.map((number, index) => (
          <NumberChip key={`${index}-${number}`} value={number} />
        ))}
        <NumberChip value="?" />
      </div>
    );
  }

  if (picture.kind === "missing") {
    return (
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2" aria-hidden>
        <NumberDots count={picture.known} />
        <span className="text-lg font-extrabold text-purple">+</span>
        <NumberChip value="?" />
        <span className="text-lg font-extrabold text-purple">=</span>
        <NumberDots count={picture.total} />
      </div>
    );
  }

  if (picture.kind === "single") {
    return (
      <div className="mb-3 flex flex-col items-center gap-1" aria-hidden>
        <NumberDots count={picture.count} />
        <span className="text-xs font-extrabold text-navy/55">{picture.caption}</span>
      </div>
    );
  }

  return (
    <div className="mb-3 flex items-center justify-center gap-2" aria-hidden>
      <NumberDots count={picture.left} />
      <span className="text-lg font-extrabold text-purple">{picture.symbol}</span>
      <NumberDots count={picture.right} />
    </div>
  );
}

function NumberChip({ value }: { value: number | string }) {
  return <span className="rounded-2xl bg-[#FFF4D0] px-3 py-2 text-lg font-extrabold text-navy">{value}</span>;
}

function NumberDots({ count, labelled = true }: { count: number; labelled?: boolean }) {
  if (count === 0) {
    return <span className="rounded-2xl bg-[#FFF4D0] px-3 py-2 text-sm font-extrabold text-navy/50">0</span>;
  }

  if (count > 100) {
    return <NumberChip value={count} />;
  }

  const tens = Math.floor(count / 10);
  const ones = count % 10;

  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#FFF4D0] p-1.5" aria-label={labelled ? `${count}` : undefined}>
      {Array.from({ length: tens }, (_, ten) => (
        <DotRow key={`ten-${ten}`} count={10} />
      ))}
      {ones > 0 ? <DotRow count={ones} /> : null}
    </div>
  );
}

function DotRow({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-5 gap-1">
      {Array.from({ length: count }, (_, item) => (
        <span key={item} className="h-3.5 w-3.5 rounded-full bg-[#E23B3B]" />
      ))}
    </div>
  );
}

function pictureFrom(prompt: string):
  | { kind: "groups"; groups: number; each: number }
  | { kind: "pair"; left: number; right: number; symbol: string }
  | { kind: "single"; count: number; caption: string }
  | { kind: "sequence"; numbers: number[] }
  | { kind: "missing"; known: number; total: number }
  | { kind: "chips"; parts: string[] }
  | null {
  const groups = prompt.match(/(\d+) groups of (\d+)/);
  if (groups) return { kind: "groups", groups: Number(groups[1]), each: Number(groups[2]) };
  const more = prompt.match(/has (\d+) apples\. She gets (\d+) more/);
  if (more) return { kind: "pair", left: Number(more[1]), right: Number(more[2]), symbol: "+" };
  const give = prompt.match(/has (\d+) apples\. She gives away (\d+)/);
  if (give) return { kind: "pair", left: Number(give[1]), right: Number(give[2]), symbol: "−" };
  const share = prompt.match(/(\d+) apples shared equally into (\d+)/);
  if (share) return { kind: "pair", left: Number(share[1]), right: Number(share[2]), symbol: "÷" };
  const greater = prompt.match(/Which number is greater, (\d+) or (\d+)\?/);
  if (greater) return { kind: "pair", left: Number(greater[1]), right: Number(greater[2]), symbol: "or" };
  const place = prompt.match(/How many (tens|hundreds|thousands) are in (\d+)\?/);
  if (place) return { kind: "single", count: Number(place[2]), caption: place[1] };
  const next = prompt.match(/What number comes next: (\d+), (\d+), (\d+)\?/);
  if (next) return { kind: "sequence", numbers: [Number(next[1]), Number(next[2]), Number(next[3])] };
  const fraction = prompt.match(/What is one (half|third|quarter|fifth|sixth|tenth) of (\d+)\?/);
  if (fraction) return { kind: "single", count: Number(fraction[2]), caption: `one ${fraction[1]}` };
  const missing = prompt.match(/(\d+) \+ \? = (\d+)/);
  if (missing) return { kind: "missing", known: Number(missing[1]), total: Number(missing[2]) };
  const money = prompt.match(/Ada has ₦(\d+)\. She gets ₦(\d+) more/);
  if (money) return { kind: "chips", parts: [`₦${money[1]}`, "+", `₦${money[2]}`] };
  const length = prompt.match(/A ribbon is (\d+) cm\. Another piece of (\d+) cm/);
  if (length) return { kind: "chips", parts: [`${length[1]} cm`, "+", `${length[2]} cm`] };
  const capacity = prompt.match(/A jug has (\d+) litres\. (\d+) more litres/);
  if (capacity) return { kind: "chips", parts: [`${capacity[1]} L`, "+", `${capacity[2]} L`] };
  const chance = prompt.match(/A bag has (\d+) red balls and (\d+) blue balls/);
  if (chance) return { kind: "chips", parts: [`${chance[1]} red`, "+", `${chance[2]} blue`] };
  const weight = prompt.match(/Which is heavier, (\d+) kg or (\d+) kg/);
  if (weight) return { kind: "chips", parts: [`${weight[1]} kg`, "or", `${weight[2]} kg`] };
  const data = prompt.match(/One group has (\d+)\. Another group has (\d+)/);
  if (data) return { kind: "chips", parts: [data[1], "or", data[2]] };
  const area = prompt.match(/A rectangle is (\d+) cm long and (\d+) cm wide/);
  if (area) return { kind: "chips", parts: [`${area[1]} cm`, "×", `${area[2]} cm`] };
  const volume = prompt.match(/A box covers (\d+) square centimetres and is (\d+) centimetres tall/);
  if (volume) return { kind: "chips", parts: [`${volume[1]} cm²`, "×", `${volume[2]} cm`] };
  const ratio = prompt.match(/There are (\d+) sweets shared equally among (\d+) children/);
  if (ratio) return { kind: "chips", parts: [`${ratio[1]} sweets`, "÷", `${ratio[2]}`] };
  const time = prompt.match(/A lesson lasts (\d+) hours and (\d+) minutes/);
  if (time) return { kind: "chips", parts: [`${time[1]} h`, "+", `${time[2]} min`] };
  const decimal = prompt.match(/(\d+) tenths is equal to how many hundredths/);
  if (decimal) return { kind: "chips", parts: [`${decimal[1]} tenths`] };
  const prime = prompt.match(/smallest prime number greater than (\d+)/);
  if (prime) return { kind: "chips", parts: [`after ${prime[1]}`] };
  const shape = prompt.match(/How many (sides|corners|faces|lines of symmetry) does (?:a|an) (.+?) have\?/);
  if (shape) return { kind: "chips", parts: [shape[2]] };
  return null;
}

function equationFrom(prompt: string, answer: string): string | null {
  const groups = prompt.match(/(\d+) groups of (\d+)/);
  if (groups) return `${groups[1]} × ${groups[2]} = ${answer}`;
  const more = prompt.match(/has (\d+) apples\. She gets (\d+) more/);
  if (more) return `${more[1]} + ${more[2]} = ${answer}`;
  const give = prompt.match(/has (\d+) apples\. She gives away (\d+)/);
  if (give) return `${give[1]} − ${give[2]} = ${answer}`;
  const share = prompt.match(/(\d+) apples shared equally into (\d+)/);
  if (share) return `${share[1]} ÷ ${share[2]} = ${answer}`;
  const greater = prompt.match(/Which number is greater, (\d+) or (\d+)\?/);
  if (greater) return `greater of ${greater[1]} and ${greater[2]} = ${answer}`;
  const place = prompt.match(/How many (tens|hundreds|thousands) are in (\d+)\?/);
  if (place) return `${place[2]} has ${answer} ${place[1]}`;
  const next = prompt.match(/What number comes next: (\d+), (\d+), (\d+)\?/);
  if (next) return `${next[1]}, ${next[2]}, ${next[3]}, ${answer}`;
  const fraction = prompt.match(/What is one (half|third|quarter|fifth|sixth|tenth) of (\d+)\?/);
  if (fraction) return `one ${fraction[1]} of ${fraction[2]} = ${answer}`;
  const lcm = prompt.match(/lowest common multiple of (\d+) and (\d+)/);
  if (lcm) return `LCM of ${lcm[1]} and ${lcm[2]} = ${answer}`;
  const hcf = prompt.match(/highest common factor of (\d+) and (\d+)/);
  if (hcf) return `HCF of ${hcf[1]} and ${hcf[2]} = ${answer}`;
  const missing = prompt.match(/(\d+) \+ \? = (\d+)/);
  if (missing) return `${missing[1]} + ${answer} = ${missing[2]}`;
  const money = prompt.match(/Ada has ₦(\d+)\. She gets ₦(\d+) more/);
  if (money) return `₦${money[1]} + ₦${money[2]} = ${answer}`;
  const length = prompt.match(/A ribbon is (\d+) cm\. Another piece of (\d+) cm/);
  if (length) return `${length[1]} cm + ${length[2]} cm = ${answer} cm`;
  const capacity = prompt.match(/A jug has (\d+) litres\. (\d+) more litres/);
  if (capacity) return `${capacity[1]} L + ${capacity[2]} L = ${answer} L`;
  const chance = prompt.match(/A bag has (\d+) red balls and (\d+) blue balls/);
  if (chance) return `${chance[1]} + ${chance[2]} = ${answer}`;
  const weight = prompt.match(/Which is heavier, (\d+) kg or (\d+) kg/);
  if (weight) return `heavier of ${weight[1]} kg and ${weight[2]} kg = ${answer} kg`;
  const data = prompt.match(/One group has (\d+)\. Another group has (\d+)/);
  if (data) return `greater of ${data[1]} and ${data[2]} = ${answer}`;
  const area = prompt.match(/A rectangle is (\d+) cm long and (\d+) cm wide/);
  if (area) return `${area[1]} × ${area[2]} = ${answer}`;
  const volume = prompt.match(/A box covers (\d+) square centimetres and is (\d+) centimetres tall/);
  if (volume) return `${volume[1]} × ${volume[2]} = ${answer}`;
  const ratio = prompt.match(/There are (\d+) sweets shared equally among (\d+) children/);
  if (ratio) return `${ratio[1]} ÷ ${ratio[2]} = ${answer}`;
  const time = prompt.match(/A lesson lasts (\d+) hours and (\d+) minutes/);
  if (time) return `${time[1]} h ${time[2]} min = ${answer} min`;
  const decimal = prompt.match(/(\d+) tenths is equal to how many hundredths/);
  if (decimal) return `${decimal[1]} tenths = ${answer} hundredths`;
  const prime = prompt.match(/smallest prime number greater than (\d+)/);
  if (prime) return `next prime after ${prime[1]} = ${answer}`;
  const shape = prompt.match(/How many (sides|corners|faces|lines of symmetry) does (?:a|an) (.+?) have\?/);
  if (shape) return `${shape[2]} has ${answer} ${shape[1]}`;
  return null;
}
