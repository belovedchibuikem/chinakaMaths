"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Owl } from "@/components/brand/owl";
import { Screen, TopBar } from "@/components/design/shell";
import { Spinner } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type Objective = { id: string; statement: string };

export default function TopicPage() {
  return (
    <AccountGate role="learner">
      {() => <TopicOverview />}
    </AccountGate>
  );
}

function TopicOverview() {
  const params = useParams<{ topicId: string }>();
  const router = useRouter();
  const [title, setTitle] = useState("Topic");
  const [skill, setSkill] = useState<string | null>(null);
  const [levelName, setLevelName] = useState("");
  const [summary, setSummary] = useState<string | null>(null);
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const ready = title !== "Topic" || summary !== null || objectives.length > 0;

  useEffect(() => {
    let active = true;
    apiFetch<{ data: Objective[] }>(`/api/v1/topics/${params.topicId}/objectives`)
      .then(async (response) => {
        const profile = await apiFetch<{ class_level_id: string | null }>("/api/v1/learner/profile");
        const levels = await apiFetch<{ data: { id: string; name: string }[] }>("/api/v1/classes/available");
        const level = levels.data.find((item) => item.id === profile.class_level_id) ?? levels.data[0];
        const subjects = level
          ? await apiFetch<{ data: { id: string }[] }>(`/api/v1/classes/${level.id}/subjects`)
          : { data: [] };
        const curricula = subjects.data[0] && level
          ? await apiFetch<{ data: { id: string }[] }>(`/api/v1/subjects/${subjects.data[0].id}/curriculum?class_id=${level.id}`)
          : { data: [] };
        const topics = curricula.data[0]
          ? await apiFetch<{ data: { id: string; title: string; summary: string | null; skill: string | null }[] }>(`/api/v1/curricula/${curricula.data[0].id}/topics`)
          : { data: [] };
        const topic = topics.data.find((item) => item.id === params.topicId);
        if (!active) return;
        setObjectives(response.data);
        setLevelName(level?.name ?? "");
        if (topic) {
          setTitle(topic.title);
          setSummary(topic.summary);
          setSkill(topic.skill);
        }
      })
      .catch((reason) => {
        if (!active) return;
        setError(reason instanceof ApiRequestError && reason.status === 404
          ? "This topic was updated. Go back to Topics and choose it again."
          : "This topic could not be loaded.");
      });

    return () => {
      active = false;
    };
  }, [params.topicId]);

  function showLesson() {
    setLessonOpen(true);
    setError(null);
    window.setTimeout(() => document.getElementById("lesson")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }

  async function startPractice(count: number) {
    setBusy(true);
    setError(null);
    try {
      const generation = await apiFetch<{ session_id: string | null; status: string }>("/api/v1/practice/generations", {
        method: "POST",
        body: JSON.stringify({
          topic_id: params.topicId,
          difficulty: "easy",
          count,
          idempotency_key: crypto.randomUUID(),
        }),
      });
      if (!generation.session_id || generation.status !== "ready") {
        setError("A checked practice set is not ready yet.");
        setBusy(false);
        return;
      }
      await apiFetch(`/api/v1/practice/sessions/${generation.session_id}/start`, { method: "POST" });
      router.push(`/learn/practice/${generation.session_id}`);
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? fieldMessage(reason) : "Practice could not be started.");
      setBusy(false);
    }
  }

  return (
    <Screen className="bg-[#F7F4FF] px-4 pt-4">
      <TopBar title={title} backHref="/learn/topics" />
      {levelName ? <p className="-mt-3 mb-3 text-center text-[13px] font-bold text-navy/50">{levelName}</p> : null}
      {error ? <ErrorState title="Topic" message={error} /> : null}
      {!summary && objectives.length === 0 && !error ? <Spinner label="Loading this topic…" /> : null}

      <section className="overflow-hidden rounded-[28px] bg-gradient-to-b from-[#C8F0FF] to-[#B7E7A0] px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="rounded-2xl bg-[#2F6B3A] px-3 py-3 text-white shadow-md">
            <p className={`break-words text-center font-extrabold tracking-tight ${lessonFor(skill, title).board.length > 18 ? "text-[15px] leading-tight sm:text-lg" : "text-xl sm:text-[22px]"}`}>{lessonFor(skill, title).board}</p>
          </div>
          <Owl className="h-28 w-28" />
        </div>
      </section>

      <section id="about" className="mt-4 rounded-[26px] bg-white px-4 py-4 shadow-[0_10px_24px_rgba(106,56,224,0.06)]">
        <h2 className="text-[16px] font-extrabold text-navy">About this Topic</h2>
        <p className="mt-2 text-[14px] font-bold leading-snug text-navy/70">{summary ?? lessonFor(skill, title).about}</p>
        <div className="mt-3 rounded-2xl bg-purple-soft px-3 py-3">
          <p className="text-sm font-extrabold text-purple">Example</p>
          <p className="mt-1 text-sm font-bold leading-snug text-navy">{lessonFor(skill, title).story}</p>
        </div>
      </section>

      <section className="mt-3 rounded-[26px] bg-white px-4 py-4 shadow-[0_10px_24px_rgba(106,56,224,0.06)]">
        <h2 className="flex items-center gap-2 text-[16px] font-extrabold text-purple">
          <span aria-hidden>◎</span> What You Will Learn
        </h2>
        <ul className="mt-3 space-y-2.5">
          {learnPoints(skill, title, objectives).map((point) => (
            <li key={point} className="flex items-start gap-2 text-[14px] font-bold text-navy">
              <span className="mt-0.5 text-mint">✓</span>
              {point}
            </li>
          ))}
        </ul>
      </section>

      {lessonOpen ? (
        <section id="lesson" className="mt-4 scroll-mt-4 rounded-[26px] bg-white px-4 py-4 shadow-[0_10px_24px_rgba(106,56,224,0.06)]">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-purple">Learn first</p>
          <h2 className="mt-1 text-[18px] font-extrabold text-navy">{title}</h2>
          <p className="mt-2 text-sm font-bold leading-snug text-navy/70">{summary ?? lessonFor(skill, title).about}</p>
          <ol className="mt-3 space-y-2">
            {learnPoints(skill, title, objectives).map((point, index) => (
              <li key={point} className="flex gap-2 text-sm font-bold text-navy">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-soft text-xs font-extrabold text-purple">{index + 1}</span>
                {point}
              </li>
            ))}
          </ol>
          <div className="mt-3 rounded-2xl bg-[#F3FBF4] px-3 py-3">
            <p className="text-sm font-extrabold text-[#2F6B3A]">Worked example</p>
            <p className="mt-1 text-sm font-bold leading-snug text-navy">{lessonFor(skill, title).story}</p>
          </div>
          <button type="button" disabled={busy} onClick={() => void startPractice(10)} className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full bg-purple font-extrabold text-white">
            {busy ? "Preparing…" : "Practise this topic"}
          </button>
        </section>
      ) : null}
      <h2 className="mb-2 mt-5 text-[16px] font-extrabold text-purple">Choose an Activity</h2>
      <div className="space-y-3 pb-4">
        <button
          type="button"
          disabled={busy || !ready}
          onClick={() => void startPractice(10)}
          className="flex min-h-[64px] w-full items-center gap-3 rounded-[22px] bg-purple px-4 text-left text-white disabled:opacity-60"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">▶</span>
          <span>
            <span className="block text-[15px] font-extrabold">{busy ? "Preparing…" : "Start Practice"}</span>
            <span className="block text-[12px] font-bold text-white/80">AI-Generated Questions</span>
          </span>
          <span className="ml-auto text-xl">›</span>
        </button>
        <button type="button" onClick={showLesson} className="flex min-h-[64px] w-full items-center gap-3 rounded-[22px] bg-[#EFE9FF] px-4 text-left text-purple">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white">☰</span>
          <span>
            <span className="block text-[15px] font-extrabold">Learn First</span>
            <span className="block text-[12px] font-bold text-purple/70">Examples & Explanation</span>
          </span>
          <span className="ml-auto text-xl">›</span>
        </button>
        <button
          type="button"
          disabled={busy || !ready}
          onClick={() => void startPractice(5)}
          className="flex min-h-[64px] w-full items-center gap-3 rounded-[22px] bg-[#FFC043] px-4 text-left text-navy disabled:opacity-60"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white">🏆</span>
          <span>
            <span className="block text-[15px] font-extrabold">Take a Quick Test</span>
            <span className="block text-[12px] font-bold text-navy/60">Check Your Understanding</span>
          </span>
          <span className="ml-auto text-xl">›</span>
        </button>
      </div>
    </Screen>
  );
}

function fieldMessage(reason: ApiRequestError): string {
  const field = reason.fieldErrors ? Object.values(reason.fieldErrors).flat()[0] : undefined;
  return field ?? reason.message;
}

type Lesson = { board: string; about: string; story: string; steps: string[] };

const lessons: Record<string, Lesson> = {
  addition: {
    board: "8 + 5 = ?",
    about: "Learn to add whole numbers by counting on, adding tens, then adding the ones.",
    story: "Ada has 8 apples and gets 5 more. Count on: 9, 10, 11, 12, 13. So 8 + 5 = 13.",
    steps: ["Start with the first number.", "Count on the second number.", "Add the tens, then the ones.", "Say the total in a full sentence."],
  },
  subtraction: {
    board: "9 − 4 = ?",
    about: "Learn to subtract whole numbers by counting back, and by taking away tens and ones.",
    story: "Ada has 9 apples and gives away 4. Count back: 8, 7, 6, 5. So 9 − 4 = 5.",
    steps: ["Start with the number you have.", "Count back what is taken away.", "Take away tens, then ones.", "Say how many are left."],
  },
  multiplication: {
    board: "6 × 4 = ?",
    about: "Learn to multiply numbers using equal groups, repeated addition, and simple word problems.",
    story: "There are 4 groups of 3 apples. Add 3 + 3 + 3 + 3. 3 + 3 = 6, 6 + 3 = 9, 9 + 3 = 12. So 4 × 3 = 12.",
    steps: ["Understand equal groups.", "Use repeated addition.", "Solve a short word problem.", "Check the total by counting every group."],
  },
  division: {
    board: "12 ÷ 3 = ?",
    about: "Learn to share objects into equal groups and check the share by multiplying.",
    story: "12 apples are shared into 3 equal groups. Each group gets 4, because 3 × 4 = 12. So 12 ÷ 3 = 4.",
    steps: ["Share into equal groups.", "Give every group the same number.", "Check by multiplying.", "Say how many are in each group."],
  },
  compare: {
    board: "Which is greater, 27 or 32?",
    about: "Learn to look at two whole numbers and say which one is greater.",
    story: "Count up from 27. 32 comes later, so 32 is greater than 27.",
    steps: ["Read both numbers.", "Count up from the smaller one.", "The later number is greater.", "Say that number on its own."],
  },
  place_value: {
    board: "How many tens are in 46?",
    about: "Learn to see a number as groups of ten, then the leftover ones.",
    story: "46 is four groups of ten, and six ones left over. The tens are 4.",
    steps: ["A ten is ten ones.", "Count the groups of ten.", "Leave the leftover ones out.", "Say how many tens you counted."],
  },
  pattern: {
    board: "4, 7, 10, ?",
    about: "Learn to find the jump in a counting pattern and take the next step.",
    story: "4, 7, 10. The jump is 3. 10 + 3 = 13, so the next number is 13.",
    steps: ["Write the numbers you can see.", "Find the jump.", "Add that jump one more time.", "Say the next number."],
  },
  fraction: {
    board: "What is one half of 8?",
    about: "Learn to share a whole into equal parts.",
    story: "One half of 8 means two equal parts. Each part is 4, because 2 × 4 = 8.",
    steps: ["Read the fraction you were asked for.", "Share into equal parts.", "Count one part.", "Check by putting the parts back together."],
  },
  missing: {
    board: "6 + ? = 10",
    about: "Learn to find the hidden part when you know the total.",
    story: "6 + ? = 10. Take 6 away from 10. 10 − 6 = 4, so the missing number is 4.",
    steps: ["Find the total.", "Find the number you already know.", "Take that number away from the total.", "The result is the missing number."],
  },
  lcm: {
    board: "LCM of 4 and 6",
    about: "Learn to find the lowest common multiple of two numbers.",
    story: "Multiples of 4 are 4, 8, 12. Multiples of 6 are 6, 12. The first shared one is 12.",
    steps: ["List the multiples of the first number.", "List the multiples of the second number.", "Find the first number in both lists.", "That number is the lowest common multiple."],
  },
  hcf: {
    board: "HCF of 12 and 18",
    about: "Learn to find the highest common factor of two numbers.",
    story: "Factors of 12 are 1, 2, 3, 4, 6, 12. Factors of 18 include 1, 2, 3, 6, 9. The greatest shared factor is 6.",
    steps: ["List the factors of the first number.", "List the factors of the second number.", "Keep the factors that appear in both lists.", "The greatest of those is the highest common factor."],
  },
  money: {
    board: "₦20 + ₦15 = ?",
    about: "Learn to add amounts of naira in a simple transaction.",
    story: "Ada has ₦20 and gets ₦15 more. 20 + 15 = 35, so she has ₦35.",
    steps: ["Read the first amount in naira.", "Read the amount that is added.", "Add the two amounts.", "Say the total in naira."],
  },
  time: {
    board: "1 h 20 min = ?",
    about: "Learn to change hours and minutes into minutes.",
    story: "1 hour is 60 minutes. 1 hour and 20 minutes is 60 + 20 = 80 minutes.",
    steps: ["Change each hour into 60 minutes.", "Keep the extra minutes.", "Add them together.", "Say the total in minutes."],
  },
  length: {
    board: "12 cm + 8 cm = ?",
    about: "Learn to join two lengths and say the total.",
    story: "A ribbon is 12 cm and another piece is 8 cm. 12 + 8 = 20, so it is 20 cm.",
    steps: ["Read the first length.", "Read the length that is joined on.", "Add the two lengths.", "Say the total with the unit."],
  },
  weight: {
    board: "Which is heavier?",
    about: "Learn to compare two weights and say which is heavier.",
    story: "Look at 6 kg and 4 kg. 6 is greater, so 6 kg is heavier.",
    steps: ["Read both weights.", "Compare the numbers.", "The greater number is heavier.", "Say that weight on its own."],
  },
  capacity: {
    board: "3 L + 2 L = ?",
    about: "Learn to add amounts of liquid in litres.",
    story: "A jug has 3 litres and 2 more litres are poured in. 3 + 2 = 5 litres.",
    steps: ["Read how much is already there.", "Read how much is poured in.", "Add the two amounts.", "Say the total in litres."],
  },
  area: {
    board: "5 cm × 4 cm = ?",
    about: "Learn to find the area of a rectangle.",
    story: "A rectangle is 5 cm by 4 cm. 5 × 4 = 20, so the area is 20 square centimetres.",
    steps: ["Read the length.", "Read the width.", "Multiply the two measurements.", "Say the area in square centimetres."],
  },
  volume: {
    board: "6 × 3 = ?",
    about: "Learn to find how much space a box takes up.",
    story: "The bottom covers 6 square centimetres and the box is 3 cm tall. 6 × 3 = 18.",
    steps: ["Read the area of the bottom.", "Read the height.", "Multiply the two measurements.", "Say the volume."],
  },
  shape: {
    board: "How many sides?",
    about: "Learn to count the sides or faces of a shape.",
    story: "A triangle has 3 straight sides. A square has 4. A cube has 6 faces.",
    steps: ["Name the shape.", "Look at the part the question asks for.", "Count those sides or faces.", "Say that count on its own."],
  },
  symmetry: {
    board: "Lines of symmetry",
    about: "Learn to count the lines that fold a shape into matching halves.",
    story: "A square folds in half in 4 ways, so it has 4 lines of symmetry.",
    steps: ["Name the shape.", "Imagine folding it so both sides match.", "Count those fold lines.", "Say how many lines of symmetry it has."],
  },
  data: {
    board: "Which group has more?",
    about: "Learn to compare the counts in two groups.",
    story: "One group has 5 and the other has 8. 8 is greater, so that group has more.",
    steps: ["Read the first count.", "Read the second count.", "The greater number has more.", "Say that number on its own."],
  },
  prime: {
    board: "Next prime after 8",
    about: "Learn to find the next prime number.",
    story: "The next prime after 8 is 11, because 9 and 10 can be divided into equal groups.",
    steps: ["Start at the next whole number.", "A prime has only two factors.", "Skip numbers that can be split into equal groups.", "Say the first prime you reach."],
  },
  decimal: {
    board: "3 tenths = ?",
    about: "Learn that ten hundredths make one tenth.",
    story: "3 tenths is 3 groups of 10 hundredths. 3 × 10 = 30 hundredths.",
    steps: ["Read how many tenths you have.", "Each tenth is 10 hundredths.", "Multiply the tenths by 10.", "Say the number of hundredths."],
  },
  ratio: {
    board: "12 shared by 3",
    about: "Learn to share a number of objects equally.",
    story: "12 sweets shared among 3 children gives 4 each, because 3 × 4 = 12.",
    steps: ["Read how many objects there are.", "Read how many equal groups.", "Share so every group has the same number.", "Check by multiplying."],
  },
  chance: {
    board: "2 red + 3 blue",
    about: "Learn to count all the outcomes in a simple event.",
    story: "2 red balls and 3 blue balls make 5 balls in the bag. 2 + 3 = 5.",
    steps: ["Count the first kind.", "Count the second kind.", "Add the two counts.", "Say how many there are altogether."],
  },
};

function lessonFor(skill: string | null, title: string): Lesson {
  if (skill && lessons[skill]) return lessons[skill];
  const name = title.toLowerCase();
  const fallback = name.includes("common multiple") ? "lcm"
    : name.includes("common factor") ? "hcf"
      : name.includes("money") || name.includes("naira") ? "money"
        : name.includes("time") ? "time"
          : name.includes("length") ? "length"
            : name.includes("weight") ? "weight"
              : name.includes("capacity") ? "capacity"
                : name.includes("area") ? "area"
                  : name.includes("volume") ? "volume"
                    : name.includes("symmetr") ? "symmetry"
                      : name.includes("shape") ? "shape"
                        : name.includes("graph") || name.includes("pictogram") || name.includes("data") || name.includes("statistic") ? "data"
                          : name.includes("prime") ? "prime"
                            : name.includes("decimal") ? "decimal"
                              : name.includes("ratio") ? "ratio"
                                : name.includes("chance") ? "chance"
                                  : name.includes("fraction") || name.includes("half") ? "fraction"
                                    : name.includes("open sentence") ? "missing"
                                      : name.includes("place") || name.includes("tens") || name.includes("hundred") ? "place_value"
                                        : name.includes("multipl") ? "multiplication"
                                          : name.includes("divis") ? "division"
                                            : name.includes("subtract") ? "subtraction"
                                              : name.includes("add") ? "addition"
                                                : name.includes("whole number") ? "compare"
                                                  : "";
  if (fallback) return lessons[fallback];
  return {
    board: title,
    about: "Read the question, work one small step, then check the total.",
    story: `Read ${title} slowly, work one small step, then check the result.`,
    steps: ["Read the example slowly.", "Work the same step on the question.", "Say the answer in a full sentence."],
  };
}

function learnPoints(skill: string | null, title: string, objectives: Objective[]): string[] {
  const points = objectives.map((objective) => objective.statement);
  for (const line of lessonFor(skill, title).steps) {
    if (!points.some((point) => point.toLowerCase() === line.toLowerCase())) points.push(line);
  }
  return points;
}
