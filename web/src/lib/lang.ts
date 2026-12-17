"use client";

import { useSyncExternalStore } from "react";

export type Lang = "ua" | "en";

const KEY = "notaLang";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read(): Lang {
  return localStorage.getItem(KEY) === "en" ? "en" : "ua";
}

export function setLang(lang: Lang) {
  localStorage.setItem(KEY, lang);
  listeners.forEach((listener) => listener());
}

export function useLang() {
  return useSyncExternalStore(subscribe, read, (): Lang => "ua");
}
