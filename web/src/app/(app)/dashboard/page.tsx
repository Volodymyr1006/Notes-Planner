import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardLoader from "./DashboardLoader";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?mode=login");

  return <DashboardLoader name={session.name} email={session.email} />;
}
