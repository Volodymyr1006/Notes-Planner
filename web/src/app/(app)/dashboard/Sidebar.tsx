import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import type { ViewName } from "@/lib/dashboard/types";
import { useApp } from "./context";
import { useDeleteList } from "./notes/useDeleteList";
import Avatar from "./ui/Avatar";
import Icon from "./ui/Icon";

const NAV = [
  { view: "overview", label: "Огляд", icon: "home" },
  { view: "notes", label: "Нотатки", icon: "note" },
  { view: "glossary", label: "Глосарій", icon: "book" },
  { view: "calendar", label: "Календар", icon: "calendar" },
  { view: "profile", label: "Профіль", icon: "user" },
] as const;

type Props = {
  view: ViewName;
  open: boolean;
  onClose: () => void;
  onNavigate: (view: ViewName) => void;
  onOpenList: (id: number) => void;
  onNewList: () => void;
};

export default function Sidebar({ view, open, onClose, onNavigate, onOpenList, onNewList }: Props) {
  const { state } = useApp();
  const deleteList = useDeleteList();
  const indicator = useRef<HTMLSpanElement>(null);
  const buttons = useRef<Partial<Record<ViewName, HTMLButtonElement | null>>>({});

  useLayoutEffect(() => {
    const move = () => {
      const button = buttons.current[view];
      if (button && indicator.current) indicator.current.style.transform = `translateY(${button.offsetTop}px)`;
    };
    move();
    document.fonts.ready.then(move);
    window.addEventListener("resize", move);
    return () => window.removeEventListener("resize", move);
  }, [view]);

  const badges: Partial<Record<ViewName, number>> = {
    notes: state.lists.reduce((sum, l) => sum + l.items.filter((i) => !i.done).length, 0),
    glossary: state.glossary.length,
  };

  return (
    <aside className={`sidebar${open ? " open" : ""}`}>
      <button className="btn-icon sidebar-close" aria-label="Закрити меню" onClick={onClose}>
        <Icon name="close" />
      </button>
      <Link href="/" className="sidebar-logo">
        <img src="/imgs/logo-white.svg" alt="Notes Planner" className="sidebar-logo-img" />
      </Link>

      <nav className="sidebar-nav">
        <span className="nav-indicator" ref={indicator} />
        {NAV.map((item) => (
          <button
            key={item.view}
            ref={(el) => {
              buttons.current[item.view] = el;
            }}
            className={`nav-item${view === item.view ? " active" : ""}`}
            onClick={() => onNavigate(item.view)}
          >
            <Icon name={item.icon} />
            {item.label}
            {badges[item.view] !== undefined && <span className="nav-badge">{badges[item.view]}</span>}
          </button>
        ))}
      </nav>

      <button className="btn btn-primary sidebar-cta" onClick={onNewList}>
        <Icon name="plus" size={15} />
        Новий список
      </button>

      <div className="sidebar-section-label">Мої списки</div>
      <div className="lists-scroll">
        {state.lists.length === 0 && (
          <div className="sidebar-lists-empty">Немає списків.<br />Створи перший кнопкою вище.</div>
        )}
        {state.lists.map((list) => (
          <div
            key={list.id}
            className={`list-item${list.id === state.activeListId ? " active" : ""}`}
            onClick={() => onOpenList(list.id)}
          >
            <span className="list-dot" />
            <span className="name">{list.name}</span>
            <span className="count">{list.items.filter((i) => i.done).length}/{list.items.length}</span>
            <button
              type="button"
              className="list-del"
              title="Видалити список"
              onClick={(e) => {
                e.stopPropagation();
                deleteList(list.id);
              }}
            >
              <Icon name="trash" size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="profile-mini" onClick={() => onNavigate("profile")}>
          <Avatar className="avatar-sm" />
          <div className="who">
            <div className="n">{state.profile.name || "Користувач"}</div>
            <div className="e">{state.profile.email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
