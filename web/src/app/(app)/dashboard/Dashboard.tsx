"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadState, STORAGE_KEY } from "@/lib/dashboard/state";
import type { AppState, ViewName } from "@/lib/dashboard/types";
import { todayKey } from "@/lib/dashboard/utils";
import CalendarView, { type EventParams } from "./calendar/CalendarView";
import { AppContext } from "./context";
import GlossaryView, { type TermParams } from "./glossary/GlossaryView";
import ListModal from "./notes/ListModal";
import NotesView from "./notes/NotesView";
import OverviewView from "./OverviewView";
import ProfileView from "./ProfileView";
import Sidebar from "./Sidebar";
import Icon from "./ui/Icon";
import { useModal } from "./ui/Modal";

const TITLES: Record<ViewName, { title: string; sub: string; addLabel?: string }> = {
  overview: { title: "Огляд", sub: "Швидкий погляд на твій день" },
  notes: { title: "Нотатки", sub: "", addLabel: "Список" },
  glossary: { title: "Глосарій", sub: "Терміни, які варто пам'ятати", addLabel: "Термін" },
  calendar: { title: "Календар", sub: "Плануй свої дні наперед", addLabel: "Подія" },
  profile: { title: "Профіль", sub: "Керуй акаунтом і налаштуваннями" },
};

export default function Dashboard({ name, email }: { name: string; email: string }) {
  const [state, setState] = useState<AppState>(() => loadState({ name: name || "Користувач", email }));
  const [view, setView] = useState<ViewName>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState({ message: "", visible: false, n: 0 });
  const listModal = useModal();
  const termModal = useModal<TermParams>();
  const eventModal = useModal<EventParams>();
  const storageFailed = useRef(false);

  const update = useCallback(
    (change: (s: AppState) => Partial<AppState>) => setState((s) => ({ ...s, ...change(s) })),
    [],
  );
  const showToast = useCallback((message: string) => setToast((t) => ({ message, visible: true, n: t.n + 1 })), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageFailed.current = false;
    } catch {
      // Usually the quota: photos are stored as data URLs.
      if (!storageFailed.current) alert("Не вдалося зберегти: у браузері закінчилось місце. Видали кілька зображень.");
      storageFailed.current = true;
    }
  }, [state]);

  useEffect(() => {
    if (!toast.visible) return;
    const timer = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2200);
    return () => clearTimeout(timer);
  }, [toast.visible, toast.n]);

  const goTo = (next: ViewName) => {
    setView(next);
    setSidebarOpen(false);
  };
  const openList = (id: number) => {
    update(() => ({ activeListId: id }));
    goTo("notes");
  };

  const meta = TITLES[view];
  const activeList = state.lists.find((l) => l.id === state.activeListId) ?? state.lists[0];
  const add = () => {
    if (view === "notes") listModal.show();
    if (view === "glossary") termModal.show({ id: null });
    if (view === "calendar") eventModal.show({ date: todayKey(), id: null });
  };

  return (
    <AppContext.Provider value={{ state, update, toast: showToast }}>
      <div className={`sidebar-overlay${sidebarOpen ? " show" : ""}`} onClick={() => setSidebarOpen(false)} />

      <div className="app-shell">
        <Sidebar
          view={view}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNavigate={goTo}
          onOpenList={openList}
          onNewList={() => listModal.show()}
        />

        <div className="main">
          <div className="topbar">
            <div className="topbar-left">
              <button className="btn-icon menu-burger" aria-label="Меню" onClick={() => setSidebarOpen(true)}>
                <Icon name="menu" />
              </button>
              <div>
                <h1>{view === "notes" ? (activeList?.name ?? "Нотатки") : meta.title}</h1>
                <div className="topbar-sub">{meta.sub}</div>
              </div>
            </div>
            {meta.addLabel && (
              <button className="btn btn-primary" id="topbarAdd" aria-label={`Додати: ${meta.addLabel}`} onClick={add}>
                <Icon name="plus" size={15} />
                <span id="topbarAddLabel">{meta.addLabel}</span>
              </button>
            )}
          </div>

          <div className="content">
            <OverviewView active={view === "overview"} onNavigate={goTo} onOpenList={openList} />
            <NotesView active={view === "notes"} />
            <GlossaryView active={view === "glossary"} modal={termModal} />
            <CalendarView active={view === "calendar"} eventModal={eventModal} />
            <ProfileView active={view === "profile"} />
          </div>
        </div>
      </div>

      <ListModal modal={listModal} onCreated={() => goTo("notes")} />

      <div className={`toast${toast.visible ? " show" : ""}`}>
        <span className="tick"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg></span>
        <span>{toast.message}</span>
      </div>
    </AppContext.Provider>
  );
}
