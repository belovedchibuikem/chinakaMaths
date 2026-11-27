const key = "chinka-setup";

export type SetupDraft = {
  name: string;
  nickname: string;
  classLevelId?: string;
  classLevelName?: string;
  subjectId?: string;
  subjectName?: string;
};

export function readSetup(): SetupDraft {
  if (typeof window === "undefined") {
    return { name: "", nickname: "" };
  }

  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as SetupDraft) : { name: "", nickname: "" };
  } catch {
    return { name: "", nickname: "" };
  }
}

export function writeSetup(next: SetupDraft): void {
  window.sessionStorage.setItem(key, JSON.stringify(next));
}
