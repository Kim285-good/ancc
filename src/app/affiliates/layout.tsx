import type { ReactNode } from "react";
import { SubPageFrame } from "@/components/subpage/SubPageFrame";

export default function Layout({ children }: { children: ReactNode }) {
  return <SubPageFrame>{children}</SubPageFrame>;
}
