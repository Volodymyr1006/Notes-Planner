import { useRouter } from "next/navigation";
import { useRef } from "react";
import LangSwitch from "@/components/LangSwitch";
import type { Prefs, Profile } from "@/lib/dashboard/types";
import { readAndResizeImage } from "@/lib/dashboard/utils";
import { useApp } from "./context";
import Avatar from "./ui/Avatar";
import Icon from "./ui/Icon";

const PREFS: { key: keyof Prefs; title: string; text: string }[] = [
  { key: "notif", title: "Сповіщення про плани", text: "Нагадувати про події з календаря" },
  { key: "hints", title: "Показувати підказки", text: "Короткі поради у порожніх станах" },
  { key: "compact", title: "Компактний режим", text: "Менші відступи у списках нотаток" },
  { key: "theme", title: "Темна тема", text: "Перемикання на світлу версію (скоро)" },
];

export default function ProfileView({ active }: { active: boolean }) {
  const { state, update, toast } = useApp();
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const { profile } = state;

  const setProfile = (patch: Partial<Profile>) => update((s) => ({ profile: { ...s.profile, ...patch } }));
  const [year, month, day] = profile.joinDate.split("-").map(Number);
  const joined = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "short", year: "numeric" }).format(new Date(year, month - 1, day));

  async function changePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Обери файл зображення");
    try {
      setProfile({ photo: await readAndResizeImage(file) });
      toast("Фото оновлено");
    } catch {
      toast("Не вдалося завантажити фото");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <section className={`view${active ? " active" : ""}`}>
      <div className="profile-card">
        <div className={`avatar-upload-wrap${profile.photo ? " has-photo" : ""}`}>
          <Avatar className="avatar-lg" />
          <button type="button" className="avatar-hover-btn" title="Змінити фото" onClick={() => fileInput.current?.click()}>
            <Icon name="camera" size={22} />
          </button>
          <button
            type="button"
            className="avatar-remove-btn"
            title="Прибрати фото"
            onClick={() => {
              setProfile({ photo: null });
              toast("Фото видалено");
            }}
          >
            <Icon name="close" size={11} />
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              changePhoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        <div className="name-block">
          <h2>{profile.name || "Користувач"}</h2>
          <p>{profile.email}</p>
          <div className="profile-stats">
            <div><div className="v">{state.lists.length}</div><div className="l">списків</div></div>
            <div><div className="v">{state.lists.flatMap((l) => l.items).filter((i) => i.done).length}</div><div className="l">виконано</div></div>
            <div><div className="v">{joined}</div><div className="l">у Ноті з</div></div>
          </div>
        </div>
      </div>

      <div className="card-panel" style={{ marginBottom: 16 }}>
        <h3>Особисті дані</h3>
        <div className="profile-grid">
          <div className="field">
            <label>Ім&apos;я</label>
            <input type="text" value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} />
          </div>
          <div className="field">
            <label>Пошта</label>
            <input type="text" value={profile.email} onChange={(e) => setProfile({ email: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="card-panel">
        <h3>Налаштування</h3>
        {PREFS.map(({ key, title, text }) => (
          <div key={key} className="pref-row">
            <div><div className="t">{title}</div><div className="d">{text}</div></div>
            <div
              className={`toggle${state.prefs[key] ? " on" : ""}`}
              role="switch"
              aria-checked={state.prefs[key]}
              aria-label={title}
              tabIndex={0}
              onClick={() => update((s) => ({ prefs: { ...s.prefs, [key]: !s.prefs[key] } }))}
            >
              <div className="knob" />
            </div>
          </div>
        ))}
        <div className="pref-row">
          <div><div className="t">Мова інтерфейсу</div><div className="d">Переклад дизайну ще не підключено</div></div>
          <LangSwitch />
        </div>
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-danger-ghost" onClick={logout}>Вийти з акаунта</button>
      </div>
    </section>
  );
}
