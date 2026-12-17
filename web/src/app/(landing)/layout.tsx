import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./landing.css";

export const metadata: Metadata = {
  title: "Notes Planner — нотатки, глосарій і план дня в одному місці",
  description: "Notes Planner — особистий застосунок для нотаток і планування подій у календарі.",
  icons: { icon: "/imgs/favicon-white.svg" },
};

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={fontVariables} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
