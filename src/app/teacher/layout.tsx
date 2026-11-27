import type { ReactNode } from "react";
import { TeacherTabBar } from "@/components/navigation/teacher-tab-bar";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <TeacherTabBar />
    </>
  );
}
