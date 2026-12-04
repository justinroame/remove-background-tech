import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Log In | Remove-Background.Tech",
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
