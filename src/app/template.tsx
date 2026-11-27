import type { ReactNode } from "react";
import { PageTransitionShell } from "../components/motion/PageTransitionShell";

export default function Template({ children }: { children: ReactNode }) {
  return <PageTransitionShell>{children}</PageTransitionShell>;
}
