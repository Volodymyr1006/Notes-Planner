import { randomInt } from "node:crypto";

const TTL_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

type Entry = { code: string; sentAt: number; attempts: number };

// Kept in memory until there is a database. globalThis survives dev hot reloads.
const store = globalThis as typeof globalThis & { codes?: Map<string, Entry> };
const codes = (store.codes ??= new Map<string, Entry>());

export function issueCode(email: string) {
  const current = codes.get(email);
  if (current && Date.now() - current.sentAt < COOLDOWN_MS) return;

  const code = String(randomInt(10000, 100000));
  codes.set(email, { code, sentAt: Date.now(), attempts: 0 });
  console.log("Код для", email, ":", code);
}

export function checkCode(email: string, code: string) {
  const entry = codes.get(email);
  if (!entry) return false;

  entry.attempts += 1;
  if (Date.now() - entry.sentAt > TTL_MS || entry.attempts > MAX_ATTEMPTS) {
    codes.delete(email);
    return false;
  }
  if (entry.code !== code) return false;

  codes.delete(email);
  return true;
}
