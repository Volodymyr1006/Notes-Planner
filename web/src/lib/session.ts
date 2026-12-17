import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "np_session";
const DAY = 24 * 60 * 60;

export type Session = { email: string; name: string; remember: boolean; exp: number };

function sign(payload: string) {
  let secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
    secret = "dev-only-secret";
  }
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSession(email: string, name: string, remember: boolean) {
  const maxAge = remember ? 10 * DAY : DAY;
  const session: Session = { email, name, remember, exp: Date.now() + maxAge * 1000 };
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");

  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    // Without maxAge the cookie disappears when the browser is closed.
    maxAge: remember ? maxAge : undefined,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const [payload, signature = ""] = token.split(".");
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

  const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
  return session.exp > Date.now() ? session : null;
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}
