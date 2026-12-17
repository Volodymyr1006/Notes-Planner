import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./dashboard.css";

export const metadata: Metadata = {
  title: "Кабінет — Notes Planner",
  icons: { icon: "/imgs/favicon-white.svg" },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
