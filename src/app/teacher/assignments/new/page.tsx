"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FieldLabel, Screen, TopBar } from "@/components/design/shell";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { AccountGate } from "@/features/auth/account-gate";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

type SchoolClass = { id: string; name: string; class_level_id: string | null };
type Topic = { id: string; title: string };

export default function NewAssignmentPage() {
  return (
    <AccountGate role="teacher">
      {() => <NewAssignment />}
    </AccountGate>
  );
}

function NewAssignment() {
  const router = useRouter();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [classId, setClassId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: SchoolClass[] }>("/api/v1/teacher/classes").then((response) => {
      setClasses(response.data);
      if (response.data[0]) setClassId(response.data[0].id);
    }).catch(() => setError("Classes could not be loaded."));
  }, []);

  useEffect(() => {
    const schoolClass = classes.find((item) => item.id === classId);
    if (!schoolClass?.class_level_id) {
      return;
    }
    apiFetch<{ data: { id: string }[] }>(`/api/v1/classes/${schoolClass.class_level_id}/subjects`)
      .then(async (subjects) => {
        const subject = subjects.data[0];
        if (!subject) return setTopics([]);
        const curricula = await apiFetch<{ data: { id: string }[] }>(`/api/v1/subjects/${subject.id}/curriculum?class_id=${schoolClass.class_level_id}`);
        const list = curricula.data[0]
          ? await apiFetch<{ data: Topic[] }>(`/api/v1/curricula/${curricula.data[0].id}/topics`)
          : { data: [] };
        setTopics(list.data);
        setTopicId(list.data[0]?.id ?? "");
      })
      .catch(() => setTopics([]));
  }, [classId, classes]);

  async function save() {
    setError(null);
    try {
      const created = await apiFetch<{ id: string }>("/api/v1/teacher/assignments", {
        method: "POST",
        body: JSON.stringify({ class_id: classId, topic_id: topicId, title }),
      });
      router.push(`/teacher/assignments/${created.id}`);
    } catch (reason) {
      setError(reason instanceof ApiRequestError ? reason.message : "The assignment could not be saved.");
    }
  }

  return (
    <Screen className="bg-[#F7F4FF]">
      <TopBar title="Assign Practice" backHref="/teacher/assignments" />
      <FieldLabel>Title</FieldLabel>
      <TextInput value={title} onChange={(event) => setTitle(event.target.value)} />
      <FieldLabel>Class</FieldLabel>
      <select className="mb-3 min-h-12 w-full rounded-2xl border border-line px-3 font-bold" value={classId} onChange={(event) => setClassId(event.target.value)}>
        {classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}
      </select>
      <FieldLabel>Published topic</FieldLabel>
      <select className="min-h-12 w-full rounded-2xl border border-line px-3 font-bold" value={topicId} onChange={(event) => setTopicId(event.target.value)}>
        {topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
      </select>
      {error ? <p className="mt-3 text-sm font-bold text-coral">{error}</p> : null}
      <Button className="mt-4" fullWidth disabled={!title || !classId || !topicId} onClick={() => void save()}>Save assignment</Button>
    </Screen>
  );
}
