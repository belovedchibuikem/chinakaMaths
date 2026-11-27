import type { ReactNode } from "react";
import { LearnerTabBar } from "@/components/navigation/learner-tab-bar";

export default function LearnLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <LearnerTabBar />
    </>
  );
}
