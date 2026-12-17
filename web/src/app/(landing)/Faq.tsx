"use client";

import { useEffect, useState } from "react";
import Reveal from "./Reveal";

const QUESTIONS = [
  ["Чи потрібно щось встановлювати?", "Ні, Notes Planner працює прямо в браузері — нічого завантажувати чи встановлювати не потрібно."],
  ["Скільки це коштує?", "Наразі Notes Planner повністю безкоштовний."],
  ["Чи потрібен пароль для входу?", "Ні — вхід відбувається за одноразовим кодом на email, пароль не потрібен і його не можна забути."],
  ["Чи збережуться мої дані?", "Так, усе зберігається автоматично в браузері. Синхронізація між пристроями зʼявиться в одному з наступних оновлень."],
  ["Чи можна користуватись з телефону?", "Так, інтерфейс підлаштовується під менші екрани."],
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (!(event.target as Element).closest(".faq-item")) setOpen(null);
    };
    document.addEventListener("click", closeOutside);
    return () => document.removeEventListener("click", closeOutside);
  }, []);

  return (
    <div className="faq-list">
      {QUESTIONS.map(([question, answer], index) => (
        <Reveal key={question} className={`faq-item${open === index ? " open" : ""}`}>
          <button
            type="button"
            className="faq-summary"
            aria-expanded={open === index}
            aria-controls={`faq-answer-${index}`}
            onClick={() => setOpen(open === index ? null : index)}
          >
            {question}
            <span className="faq-icon" aria-hidden="true">
              <svg className="icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            </span>
          </button>
          <div className="faq-answer" id={`faq-answer-${index}`}>
            <div className="faq-answer-inner"><p>{answer}</p></div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
