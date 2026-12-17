import type { ViewName } from "@/lib/dashboard/types";
import { byTime, colorFor, eventTimeRange, mutedColor, todayKey } from "@/lib/dashboard/utils";
import { useApp } from "./context";
import Icon from "./ui/Icon";

type Props = { active: boolean; onNavigate: (view: ViewName) => void; onOpenList: (id: number) => void };

export default function OverviewView({ active, onNavigate, onOpenList }: Props) {
  const { state } = useApp();
  const items = state.lists.flatMap((l) => l.items);
  const todays = [...(state.events[todayKey()] ?? [])].sort(byTime);
  const hour = new Date().getHours();
  const salute = hour < 6 ? "Доброї ночі" : hour < 12 ? "Доброго ранку" : hour < 18 ? "Доброго дня" : "Доброго вечора";

  const stats = [
    { icon: "note", value: state.lists.length, label: "Списків" },
    { icon: "check", value: items.filter((i) => i.done).length, label: "Виконано" },
    { icon: "clock", value: items.filter((i) => !i.done).length, label: "Активні пункти" },
    { icon: "calendar", value: todays.length, label: "Подій сьогодні" },
  ] as const;

  const link = (view: ViewName, label: string) => (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onNavigate(view);
      }}
    >
      {label} →
    </a>
  );

  return (
    <section className={`view${active ? " active" : ""}`}>
      <div className="greeting">
        <h2>{salute}, {state.profile.name || "Користувач"}! 👋</h2>
        <p>{new Intl.DateTimeFormat("uk-UA", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</p>
      </div>
      <div className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon"><Icon name={stat.icon} /></div>
            <div className="val">{stat.value}</div>
            <div className="lbl">{stat.label}</div>
          </div>
        ))}
      </div>
      <div className="dash-grid">
        <div className="card-panel">
          <h3>План на сьогодні {link("calendar", "Календар")}</h3>
          <div className="agenda-mini">
            {todays.length === 0 && <div className="dash-empty">На сьогодні планів немає. Загляни в календар, щоб додати.</div>}
            {todays.map((event) => (
              <div
                key={event.id}
                className="agenda-mini-row"
                style={{ "--pill-line": mutedColor(colorFor(event.type || "Інше", state.eventTypeColors)) } as React.CSSProperties}
              >
                <span className="t">{eventTimeRange(event) || "—"}</span>
                <span className="n">{event.title}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card-panel">
          <h3>Прогрес списків {link("notes", "Всі")}</h3>
          <div className="lists-progress">
            {state.lists.length === 0 && <div className="dash-empty">Списків ще немає.</div>}
            {state.lists.map((list) => {
              const done = list.items.filter((i) => i.done).length;
              const percent = list.items.length ? Math.round((done / list.items.length) * 100) : 0;
              return (
                <div key={list.id} className="lp-row" onClick={() => onOpenList(list.id)}>
                  <div className="lp-top">
                    <span className="lname">{list.name}</span>
                    <span className="lcount">{done}/{list.items.length}</span>
                  </div>
                  <div className="lp-track"><div className="lp-fill" style={{ width: `${percent}%` }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
