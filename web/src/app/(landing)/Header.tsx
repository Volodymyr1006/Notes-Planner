"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LangSwitch from "@/components/LangSwitch";
import { setLang, useLang, type Lang } from "@/lib/lang";

function CompactLang() {
  const lang = useLang();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <div className="lang-compact" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="lang-compact-btn"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Мова інтерфейсу"
        onClick={() => setOpen(!open)}
      >
        <svg className="icon" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3c2.4 2.4 3.8 5.6 3.8 9s-1.4 6.6-3.8 9c-2.4-2.4-3.8-5.6-3.8-9s1.4-6.6 3.8-9Z" />
        </svg>
      </button>
      <ul className={`lang-compact-menu${open ? " show" : ""}`}>
        {(["ua", "en"] as Lang[]).map((code) => (
          <li
            key={code}
            className={code === lang ? "active" : ""}
            onClick={() => {
              setLang(code);
              setOpen(false);
            }}
          >
            {code.toUpperCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Header() {
  return (
    <nav className="nav">
      <div className="wrap">
        <Link
          href="/"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <img className="brand-logo brand-logo-full" src="/imgs/logo-white.svg" alt="Notes Planner" />
          <span className="brand-compact">
            <img className="brand-logo-icon" src="/imgs/favicon-white.svg" alt="" />
            <span className="brand-compact-text">Notes Planner</span>
          </span>
        </Link>
        <div className="nav-mid">
          <div className="nav-links">
            <a href="#features">Можливості</a>
            <a href="#why">Чому ми</a>
            <a href="#faq">FAQ</a>
          </div>
        </div>
        <div className="nav-actions">
          {/* Plain links: login has its own root layout, so a full load happens anyway. */}
          <a className="btn btn-ghost btn-sm" href="/login?mode=login">Увійти</a>
          <a className="btn btn-primary btn-sm" href="/login">Реєстрація</a>
          <LangSwitch />
          <CompactLang />
        </div>
      </div>
    </nav>
  );
}
