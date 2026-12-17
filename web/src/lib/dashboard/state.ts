import type { AppState, CalEvent } from "./types";
import { fmtDate, sanitizeHtml, todayKey } from "./utils";

export const STORAGE_KEY = "notaAppState";

export type User = { name: string; email: string };

/** Demo content shown on the very first visit. */
function demoState(user: User): AppState {
  const now = new Date();
  const events: Record<string, CalEvent[]> = {};
  let eventId = 1;
  const seed = (day: number, title: string, time: string) => {
    const date = new Date(now.getFullYear(), now.getMonth(), day);
    const key = fmtDate(date.getFullYear(), date.getMonth(), date.getDate());
    (events[key] ||= []).push({ id: eventId++, title, time });
  };
  const today = now.getDate();
  seed(today, "Дзвінок з командою", "10:00");
  seed(today, "Спортзал", "19:00");
  seed(today + 1, "Здати звіт", "14:00");
  seed(today + 3, "День народження Олі", "09:00");
  seed(today - 2, "Підсумки тижня", "17:30");
  seed(Math.min(today + 7, 27), "Поїздка за місто", "08:00");

  const items = (from: number, rows: [string, boolean][]) =>
    rows.map(([text, done], i) => ({ id: from + i, text, done }));

  return {
    lists: [
      { id: 1, name: "Цей тиждень", items: items(1, [["Підготувати презентацію", true], ["Купити продукти", false], ["Подзвонити батькам", false], ["Дописати нотатки для проєкту", false]]) },
      { id: 2, name: "Покупки", items: items(5, [["Молоко", false], ["Кава", true], ["Хліб", false]]) },
      { id: 3, name: "Робочі задачі", items: [] },
    ],
    listIdCounter: 4,
    itemIdCounter: 100,
    activeListId: 1,
    events,
    eventIdCounter: eventId,
    profile: { name: user.name, email: user.email, photo: null, joinDate: todayKey() },
    prefs: { notif: true, hints: true, compact: false, theme: true },
    glossary: [
      { id: 1, term: "API", explanationHtml: "<strong>Application Programming Interface</strong> — набір правил, за якими одна програма може звертатись до функцій чи даних іншої.", category: "Розробка", priority: "high", learned: false },
      { id: 2, term: "Webhook", explanationHtml: "Спосіб, яким сервіс сам надсилає дані іншому сервісу одразу після певної події, без постійних запитів.", category: "Розробка", priority: "medium", learned: false },
      { id: 3, term: "MVP", explanationHtml: '<mark class="term-mark">Minimum Viable Product</mark> — мінімальна робоча версія продукту, щоб перевірити гіпотезу на реальних користувачах.', category: "Продукт", priority: "high", learned: false },
      { id: 4, term: "UI/UX", explanationHtml: "UI — як інтерфейс <u>виглядає</u>. UX — як зручно ним користуватись. Разом визначають, наскільки приємно працювати з продуктом.", category: "Продукт", priority: "medium", learned: false },
      { id: 5, term: "Інтервальне повторення", explanationHtml: "Техніка запам'ятовування, коли матеріал повторюють через поступово зростаючі проміжки часу.", category: "Навчання", priority: "low", learned: false },
      { id: 6, term: "Активне пригадування", explanationHtml: "Замість перечитування — спроба самостійно відтворити інформацію з пам'яті. Працює краще за пасивне читання.", category: "Навчання", priority: "medium", learned: false },
    ],
    glossaryIdCounter: 8,
    categoryColors: {},
    eventTypeColors: {
      Робота: "#8b6bff", Особисте: "#4fd1c5", Навчання: "#e8b34f", Спорт: "#e88ba3", Інше: "#8b93a8",
    },
  };
}

export function loadState(user: User): AppState {
  const demo = demoState(user);
  let saved: Partial<AppState> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch (error) {
    console.warn("Не вдалося прочитати збережені дані, використовую демо-дані.", error);
  }
  const state: AppState = { ...demo, ...saved, profile: { ...demo.profile, ...saved.profile } };
  state.glossary = state.glossary.map((t) => ({ ...t, explanationHtml: sanitizeHtml(t.explanationHtml) }));
  return state;
}
