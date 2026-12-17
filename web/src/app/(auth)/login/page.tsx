import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import LoginForm from "./LoginForm";

type Props = { searchParams: Promise<{ mode?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const session = await getSession();
  if (session?.remember) redirect("/dashboard");

  const { mode } = await searchParams;
  return <LoginForm wantsSignIn={mode === "login"} />;
}
