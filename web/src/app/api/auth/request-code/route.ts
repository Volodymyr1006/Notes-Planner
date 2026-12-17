import { issueCode } from "@/lib/codes";
import { isValidEmail } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) return Response.json({ success: false }, { status: 400 });

  issueCode(email);
  return Response.json({ success: true });
}
