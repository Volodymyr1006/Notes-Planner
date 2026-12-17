"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import LangSwitch from "@/components/LangSwitch";
import { saveProfile } from "@/lib/profile";
import { isValidEmail } from "@/lib/validation";
import TextField from "./TextField";

const LOGGED_BEFORE_KEY = "notaHasLoggedInBefore";
const RESEND_SECONDS = 30;

const noSubscribe = () => () => {};

function postJson(url: string, body: object) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export default function LoginForm({ wantsSignIn }: { wantsSignIn: boolean }) {
  const loggedBefore = useSyncExternalStore(
    noSubscribe,
    () => localStorage.getItem(LOGGED_BEFORE_KEY) === "true",
    () => false,
  );
  // A returning user who clicked "Увійти" gets the short form: just email and code.
  const signIn = wantsSignIn && loggedBefore;

  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [remember, setRemember] = useState(false);
  const [step, setStep] = useState<"email" | "code">("email");
  const [errors, setErrors] = useState({ name: "", email: "", code: "" });
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [toast, setToast] = useState({ message: "", visible: false });
  const [done, setDone] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  useEffect(() => {
    if (!toast.visible) return;
    const timer = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2600);
    return () => clearTimeout(timer);
  }, [toast.visible]);

  useEffect(() => {
    if (step !== "code") return;
    const timer = setTimeout(() => codeRef.current?.focus(), 400);
    return () => clearTimeout(timer);
  }, [step]);

  const showToast = (message: string) => setToast({ message, visible: true });

  async function requestCode(message: string) {
    const response = await postJson("/api/auth/request-code", { email: email.trim() });
    if (!response.ok) {
      showToast("Не вдалося надіслати код");
      return false;
    }
    setSecondsLeft(RESEND_SECONDS);
    showToast(message);
    return true;
  }

  async function submitEmail() {
    const next = { name: "", email: "", code: "" };
    if (!signIn && !name.trim()) next.name = "Введи ім'я користувача";
    if (!email.trim()) next.email = "Будь ласка, введіть вашу email адресу";
    else if (!isValidEmail(email.trim())) next.email = "Введіть коректну email адресу, наприклад name@example.com";
    setErrors(next);
    if (next.name || next.email) return;

    if (await requestCode("Код надіслано на пошту")) setStep("code");
  }

  async function submitCode() {
    const response = code.trim()
      ? await postJson("/api/auth/verify-code", {
          email: email.trim(),
          code: code.trim(),
          name: signIn ? "" : name.trim(),
          remember: !signIn && remember,
        })
      : null;

    if (!response?.ok) {
      setErrors((e) => ({ ...e, code: "Невірний код, спробуй ще раз" }));
      return;
    }
    setDone(true);
    showToast("Вхід виконано!");
    saveProfile(signIn ? "" : name.trim(), email.trim());
    localStorage.setItem(LOGGED_BEFORE_KEY, "true");
    setTimeout(() => router.push("/dashboard"), 700);
  }

  function changeEmail(value: string) {
    setEmail(value);
    setErrors((e) => ({ ...e, email: "" }));
    if (step === "code") {
      setStep("email");
      setCode("");
    }
  }

  const submitLabel = done ? "Готово ✓" : signIn ? "Продовжити" : "Створити акаунт";

  return (
    <>
      <div className="glow glow-a" />
      <div className="glow glow-b" />

      <main className="auth-shell">
        <div className="auth-card">
          <Link href="/" className="back-link">
            <svg className="icon" viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6" /></svg> Назад
          </Link>
          <Link href="/" className="top-logo"><img src="/imgs/logo-white.svg" alt="Notes Planner" /></Link>
          <p className="tagline">Твій особистий помічник</p>
          <h1>Увійти в акаунт</h1>

          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step === "email") submitEmail();
              else submitCode();
            }}
          >
            {!signIn && (
              <TextField
                id="name-input"
                type="text"
                label="Ім'я користувача"
                placeholder="Як до тебе звертатись?"
                autoComplete="off"
                value={name}
                error={errors.name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((x) => ({ ...x, name: "" }));
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  emailRef.current?.focus();
                }}
                clearLabel="Очистити ім'я"
                onClear={() => setName("")}
              />
            )}

            <TextField
              ref={emailRef}
              id="email-input"
              type="email"
              label="Email"
              placeholder="Твій email"
              autoComplete="email"
              value={email}
              error={errors.email}
              onChange={(e) => changeEmail(e.target.value)}
              clearLabel="Змінити email"
              onClear={() => {
                changeEmail("");
                emailRef.current?.focus();
              }}
            />

            {!signIn && (
              <label className="remember-row">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span className="checkbox-box">
                  <svg className="icon" viewBox="0 0 24 24"><path d="M5 12l5 5L19 7" /></svg>
                </span>
                Запам&apos;ятати мене
              </label>
            )}

            <p className="helper-text">Ми надішлемо код підтвердження на цю адресу</p>

            <div className={`code-wrap${step === "code" ? " show" : ""}`} inert={step !== "code"}>
              <div className="code-wrap-inner">
                <div className={`input-wrap${errors.code ? " error" : ""}`}>
                  <label htmlFor="code-input">Код підтвердження</label>
                  <input
                    ref={codeRef}
                    id="code-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Введи код"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setErrors((x) => ({ ...x, code: "" }));
                    }}
                  />
                  <p className="error-text" role="alert">{errors.code}</p>
                </div>
                <p className="helper-text">Ми надіслали код на твою пошту</p>
                <button
                  type="button"
                  className="resend-btn"
                  disabled={secondsLeft > 0}
                  onClick={() => requestCode("Код надіслано повторно")}
                >
                  Надіслати повторно{secondsLeft > 0 ? ` (${secondsLeft}с)` : ""}
                </button>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={done}>{submitLabel}</button>
          </form>

          <LangSwitch />
        </div>
      </main>

      <div className={`toast${toast.visible ? " show" : ""}`}>
        <span className="tick">✓</span>
        <span>{toast.message}</span>
      </div>
    </>
  );
}
