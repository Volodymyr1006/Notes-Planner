import type { CalEvent, Priority } from "./types";

export const pad = (n: number) => String(n).padStart(2, "0");
export const fmtDate = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export function todayKey() {
  const now = new Date();
  return fmtDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export const PRIORITY: { id: Priority; label: string; color: string; flag: string }[] = [
  { id: "low", label: "Низький", color: "#8b93a8", flag: "#4a4a52" },
  { id: "medium", label: "Середній", color: "#e8b34f", flag: "#5c4a2a" },
  { id: "high", label: "Високий", color: "#ef6b6b", flag: "#5c2f2f" },
];
export const priorityInfo = (id: Priority) => PRIORITY.find((p) => p.id === id) ?? PRIORITY[1];

export const PALETTE = [
  "#8b6bff", "#4fd1c5", "#e8b34f", "#e88ba3", "#8b93a8",
  "#ffe100", "#8ce99a", "#7dd3fc", "#f8a1c4", "#c4b1ff",
];

export const DEFAULT_EVENT_TYPES = ["Робота", "Навчання", "Особисте", "Спорт", "Інше"];
export const NO_CATEGORY = "Без категорії";

/** The colour chosen by the user, or a stable one derived from the name. */
export function colorFor(name: string, chosen: Record<string, string>) {
  if (chosen[name]) return chosen[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);

export const hexAlpha = (hex: string, alpha: number) =>
  `rgba(${channel(hex, 1)},${channel(hex, 3)},${channel(hex, 5)},${alpha})`;

export function mutedColor(hex: string, s = 32, l = 27) {
  const r = channel(hex, 1) / 255, g = channel(hex, 3) / 255, b = channel(hex, 5) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const c = (1 - Math.abs((2 * l) / 100 - 1)) * (s / 100);
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l / 100 - c / 2;
  const [r2, g2, b2] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r2)}${toHex(g2)}${toHex(b2)}`;
}

export const eventTimeRange = (e: CalEvent) => (e.time && e.endTime ? `${e.time}–${e.endTime}` : e.time || "");

export const byTime = (a: CalEvent, b: CalEvent) => (a.time || "").localeCompare(b.time || "");

/** "930", "9:30" or "9" -> minutes from midnight. */
export function parseTime(raw: string) {
  const s = raw.trim();
  let h: number, m: number;
  if (s.includes(":")) {
    [h, m] = s.split(":").map((part) => parseInt(part, 10));
  } else if (/^\d{3,4}$/.test(s)) {
    const digits = s.padStart(4, "0");
    h = Number(digits.slice(0, 2));
    m = Number(digits.slice(2));
  } else if (/^\d{1,2}$/.test(s)) {
    h = Number(s);
    m = 0;
  } else return null;
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function formatMinutes(total: number) {
  total = ((total % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/* The explanation is user HTML (it can be pasted from anywhere), so only a few
   formatting tags and highlight colours survive. */
const ALLOWED_TAGS = new Set(["STRONG", "B", "U", "EM", "MARK", "BR"]);
const HIGHLIGHTS = new Set(["#ffe100", "#8ce99a", "#7dd3fc", "#f8a1c4", "#c4b1ff"]);

export function sanitizeHtml(html: string) {
  // A <template> is inert: nothing inside it loads or runs while we clean it.
  const template = document.createElement("template");
  template.innerHTML = html || "";
  const root = template.content;

  root
    .querySelectorAll("script,style,iframe,object,embed,link,meta,img,svg,form,input,button,textarea,select,video,audio,source,base,noscript")
    .forEach((el) => el.remove());

  let unwrap: Element | undefined;
  while ((unwrap = [...root.querySelectorAll("*")].find((el) => !ALLOWED_TAGS.has(el.tagName)))) {
    unwrap.replaceWith(...unwrap.childNodes);
  }

  root.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach(({ name, value }) => {
      const style = /^background:\s*(#[0-9a-f]{6})\s*;?$/i.exec(value.trim());
      const keep =
        el.tagName === "MARK" &&
        ((name === "class" && value === "term-mark") ||
          (name === "data-color" && HIGHLIGHTS.has(value.toLowerCase())) ||
          (name === "style" && !!style && HIGHLIGHTS.has(style[1].toLowerCase())));
      if (!keep) el.removeAttribute(name);
    });
  });

  return template.innerHTML;
}

export function stripHtml(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html || "";
  return template.content.textContent ?? "";
}

export function readAndResizeImage(file: File, maxSize = 256) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Не вдалося прочитати зображення"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
