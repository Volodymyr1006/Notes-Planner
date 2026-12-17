import { useLayoutEffect, useRef, useState } from "react";
import type { CalEvent } from "@/lib/dashboard/types";
import { eventTimeRange, fmtDate, todayKey } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import Icon from "../ui/Icon";
import { useModal } from "../ui/Modal";
import DayModal from "./DayModal";
import EventModal from "./EventModal";
import { Location, usePillStyle } from "./EventPill";
import EventViewModal from "./EventViewModal";

export type EventParams = { date: string; id: number | null };

const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];

type Props = { active: boolean; eventModal: ReturnType<typeof useModal<EventParams>> };

export default function CalendarView({ active, eventModal }: Props) {
  const { state, toast } = useApp();
  const pillStyle = usePillStyle();
  const dayModal = useModal<string>();
  const viewModal = useModal<{ date: string; id: number }>();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const grid = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const transition = useRef<{ direction: number; ghost: HTMLDivElement } | null>(null);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const today = todayKey();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const offset = (month.getDay() + 6) % 7;

  // Cells that belong to the neighbouring months stay empty (null).
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const eventsOn = (day: number) => state.events[fmtDate(year, monthIndex, day)] ?? [];

  /* A copy of the old month slides out while the new one slides in. */
  function navigate(direction: number) {
    if (transition.current) return;
    const ghost = document.createElement("div");
    ghost.className = "cal-ghost";
    ghost.innerHTML = track.current!.innerHTML;
    grid.current!.style.height = `${grid.current!.offsetHeight}px`;
    grid.current!.appendChild(ghost);
    transition.current = { direction, ghost };
    setMonth(new Date(year, monthIndex + direction, 1));
  }

  useLayoutEffect(() => {
    if (!transition.current) return;
    const { direction, ghost } = transition.current;
    const element = track.current!;
    const enter = direction > 0 ? "cal-off-right" : "cal-off-left";
    const exit = direction > 0 ? "cal-off-left" : "cal-off-right";

    element.classList.add("cal-no-anim", enter);
    void element.offsetWidth;
    element.classList.remove("cal-no-anim");
    const height = element.scrollHeight;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        element.classList.remove(enter);
        ghost.classList.add(exit);
        grid.current!.style.height = `${height}px`;
      }),
    );
    // A timer rather than transitionend, which never fires in a hidden tab.
    setTimeout(() => {
      ghost.remove();
      grid.current!.style.height = "";
      transition.current = null;
    }, 600);
  }, [month]);

  // Long titles scroll on hover; this needs the rendered widths.
  useLayoutEffect(() => {
    grid.current?.querySelectorAll<HTMLElement>(".day-events .ev-pill").forEach((pill) => {
      const text = pill.querySelector<HTMLElement>(".ev-pill-text")!;
      const overflow = text.offsetWidth - pill.clientWidth + 16;
      pill.classList.toggle("is-overflow", overflow > 0);
      if (overflow > 0) pill.style.setProperty("--marquee-dist", `-${overflow + 4}px`);
    });
  });

  const openEvent = (date: string, event: CalEvent) => (e: React.MouseEvent) => {
    e.stopPropagation();
    viewModal.show({ date, id: event.id });
  };

  return (
    <>
      <section className={`view${active ? " active" : ""}`}>
        <div className="cal-toolbar">
          <div className="cal-nav">
            <button className="btn-icon" aria-label="Попередній місяць" onClick={() => navigate(-1)}><Icon name="left" /></button>
            <div className="cal-title">{MONTHS[monthIndex]} {year}</div>
            <button className="btn-icon" aria-label="Наступний місяць" onClick={() => navigate(1)}><Icon name="right" /></button>
          </div>
          <button
            className="cal-today-btn"
            onClick={() => {
              const now = new Date();
              setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
              toast("Перейшли до сьогодні");
            }}
          >
            Сьогодні
          </button>
        </div>
        <div className="weekdays">{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>

        <div className="calendar-grid" ref={grid}>
          <div className="cal-grid-track" ref={track}>
            {weeks.map((week, w) => {
              const busy = week.map((day) => !!day && eventsOn(day).length > 0);
              return (
                <div key={w} className="cal-row">
                  {week.map((day, i) => {
                    if (!day) return <div key={i} className="day-cell day-cell-empty" />;
                    const date = fmtDate(year, monthIndex, day);
                    const events = eventsOn(day);
                    // Busy cells grow next to empty neighbours, and those shrink.
                    const neighbour = (value: boolean) => (i > 0 && busy[i - 1] === value) || (i < 6 && busy[i + 1] === value);
                    const size = busy[i] ? (neighbour(false) ? " grow-1" : "") : neighbour(true) ? " shrink-1" : "";
                    return (
                      <div key={i} className={`day-cell${date === today ? " is-today" : ""}${size}`} onClick={() => dayModal.show(date)}>
                        <span className="day-num">{day}</span>
                        {events.length > 3 && <span className="day-count-badge">{events.length}+</span>}
                        <div className="day-events">
                          {events.slice(0, 3).map((event) => (
                            <div key={event.id} className="ev-pill" style={pillStyle(event)} onClick={openEvent(date, event)}>
                              <span className="ev-pill-text">
                                {eventTimeRange(event) && <><span className="ev-pill-time">{eventTimeRange(event)}</span> </>}
                                {event.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        <div className="calendar-agenda">
          {Array.from({ length: days }, (_, i) => i + 1).map((day) => {
            const date = fmtDate(year, monthIndex, day);
            const events = eventsOn(day);
            return (
              <div key={date} className={`agenda-row${date === today ? " is-today" : ""}`} onClick={() => dayModal.show(date)}>
                <div className="agenda-date">
                  <div className="d">{day}</div>
                  <div className="w">{WEEKDAYS[(offset + day - 1) % 7]}</div>
                </div>
                <div className="agenda-events">
                  {events.length === 0 && <span className="agenda-empty">Немає планів</span>}
                  {events.map((event) => (
                    <div key={event.id} className="ev-pill agenda-ev" style={pillStyle(event)} onClick={openEvent(date, event)}>
                      <div className="ev-pill-main">
                        {eventTimeRange(event) && <span className="ev-pill-time">{eventTimeRange(event)}</span>}
                        <span className="ev-pill-title">{event.title}</span>
                      </div>
                      {event.location && <Location className="ev-pill-loc" text={event.location} />}
                    </div>
                  ))}
                </div>
                <div className="agenda-add"><Icon name="plus" size={14} /></div>
              </div>
            );
          })}
        </div>
      </section>

      <DayModal
        modal={dayModal}
        onOpenEvent={(date, id) => {
          dayModal.hide();
          viewModal.show({ date, id });
        }}
        onAdd={(date) => {
          dayModal.hide();
          eventModal.show({ date, id: null });
        }}
      />
      <EventViewModal
        modal={viewModal}
        onEdit={(date, id) => {
          viewModal.hide();
          eventModal.show({ date, id });
        }}
      />
      <EventModal modal={eventModal} />
    </>
  );
}
