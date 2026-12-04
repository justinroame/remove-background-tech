import type { Metadata } from "next";
import HomeUploader from "@/components/HomeUploader";

export const metadata: Metadata = {
  alternates: { canonical: "https://remove-background.tech/" },
};

export default function HomePage() {
  return <HomeUploader />;
}
