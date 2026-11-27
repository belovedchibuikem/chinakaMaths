import type { ReactNode } from "react";
import { ParentTabBar } from "@/components/navigation/parent-tab-bar";

export default function ParentLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ParentTabBar />
    </>
  );
}
