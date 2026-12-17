import { checkCode } from "@/lib/codes";
import { createSession } from "@/lib/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").trim();

  if (!checkCode(email, code)) return Response.json({ success: false }, { status: 401 });

  const name = String(body?.name ?? "").trim().slice(0, 60);
  await createSession(email, name, body?.remember === true);
  return Response.json({ success: true });
}
