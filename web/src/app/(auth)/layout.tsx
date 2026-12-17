import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./login.css";

export const metadata: Metadata = {
  title: "Вхід — Notes Planner",
  icons: { icon: "/imgs/favicon-white.svg" },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
