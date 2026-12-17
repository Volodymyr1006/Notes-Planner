"use client";

import { useLayoutEffect, useRef } from "react";
import { setLang, useLang, type Lang } from "@/lib/lang";

const LANGS: Lang[] = ["ua", "en"];

export default function LangSwitch() {
  const lang = useLang();
  const indicator = useRef<HTMLSpanElement>(null);
  const buttons = useRef<Partial<Record<Lang, HTMLButtonElement | null>>>({});

  useLayoutEffect(() => {
    const move = () => {
      const button = buttons.current[lang];
      if (!button || !indicator.current) return;
      indicator.current.style.width = `${button.offsetWidth}px`;
      indicator.current.style.left = `${button.offsetLeft}px`;
    };
    move();
    document.fonts.ready.then(move);
    // Also re-measures when a hidden parent (a dashboard view) becomes visible.
    const observer = new ResizeObserver(move);
    observer.observe(indicator.current!.parentElement!);
    return () => observer.disconnect();
  }, [lang]);

  return (
    <div className="lang-segment" role="group" aria-label="Мова інтерфейсу">
      <span className="lang-seg-indicator" ref={indicator} aria-hidden="true" />
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          ref={(el) => {
            buttons.current[code] = el;
          }}
          className={`lang-seg-btn${code === lang ? " active" : ""}`}
          aria-pressed={code === lang}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
