"use client";

import dynamic from "next/dynamic";

// The data lives in localStorage, so the dashboard can only render in the browser.
const Dashboard = dynamic(() => import("./Dashboard"), { ssr: false });

export default function DashboardLoader({ name, email }: { name: string; email: string }) {
  return <Dashboard name={name} email={email} />;
}
