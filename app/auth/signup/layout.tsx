import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Sign Up | Remove-Background.Tech",
};

export default function SignupLayout({ children }: { children: ReactNode }) {
  return children;
}
