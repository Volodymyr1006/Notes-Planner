import { useState } from "react";
import type { Item } from "@/lib/dashboard/types";
import { useApp } from "../context";
import { collapse } from "../ui/collapse";
import EmptyState from "../ui/EmptyState";
import Icon from "../ui/Icon";
import { useDeleteList } from "./useDeleteList";

export default function NotesView({ active }: { active: boolean }) {
  const { state, update, toast } = useApp();
  const deleteList = useDeleteList();
  const [text, setText] = useState("");

  const list = state.lists.find((l) => l.id === state.activeListId) ?? state.lists[0];
  const total = list?.items.length ?? 0;
  const done = list?.items.filter((i) => i.done).length ?? 0;

  const changeItems = (change: (items: Item[]) => Item[]) =>
    update((s) => ({ lists: s.lists.map((l) => (l.id === list.id ? { ...l, items: change(l.items) } : l)) }));

  function addItem() {
    const value = text.trim();
    if (!list || !value) return;
    update((s) => ({
      lists: s.lists.map((l) => (l.id === list.id ? { ...l, items: [...l.items, { id: s.itemIdCounter, text: value, done: false }] } : l)),
      itemIdCounter: s.itemIdCounter + 1,
    }));
    setText("");
  }

  function deleteItem(id: number, row: HTMLElement) {
    const remove = () => changeItems((items) => items.filter((i) => i.id !== id));
    toast("Пункт видалено");
    if (total > 1) collapse(row, remove);
    else remove();
  }

  return (
    <section className={`view${active ? " active" : ""}`}>
      <div className="notes-head">
        <div>
          <h2>{list?.name ?? "Немає списків"}</h2>
          <p className="notes-sub">{list ? `${done} з ${total} виконано` : "Створи перший список, щоб почати"}</p>
        </div>
        <button className="btn-icon danger" title="Видалити список" onClick={() => list && deleteList(list.id)}>
          <Icon name="trash" />
        </button>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }} />
      </div>
      <div className="quick-add">
        <input
          type="text"
          placeholder="Додати нову нотатку і натиснути Enter..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addItem();
          }}
        />
        <button className="btn btn-primary" onClick={addItem}>
          <Icon name="plus" size={15} />
          Додати
        </button>
      </div>

      <div className={`check-list${state.prefs.compact ? " compact" : ""}`}>
        {list?.items.map((item) => (
          <div key={item.id} className={`check-item${item.done ? " done" : ""}`}>
            <span className="check-box" onClick={() => changeItems((items) => items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)))}>
              <svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg>
            </span>
            <span className="txt" onClick={() => changeItems((items) => items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)))}>
              {item.text}
            </span>
            <button className="del" aria-label="Видалити пункт" onClick={(e) => deleteItem(item.id, e.currentTarget.parentElement!)}>
              <Icon name="trash" size={15} />
            </button>
          </div>
        ))}
      </div>

      {!list && <EmptyState title="Списків ще немає" sub="Натисни «Новий список» ліворуч, щоб почати." />}
      {list && total === 0 && <EmptyState title="Список порожній" sub="Додай першу нотатку у полі вище, щоб почати" />}

      {total > 0 && (
        <div className="notes-footer-row">
          <span>{total} пункт{total === 1 ? "" : total < 5 ? "и" : "ів"}</span>
          <button
            className="btn-ghost"
            style={{ padding: "7px 12px", borderRadius: 9, fontSize: 12.5, visibility: done > 0 ? "visible" : "hidden" }}
            onClick={() => {
              changeItems((items) => items.filter((i) => !i.done));
              toast("Виконані пункти прибрано");
            }}
          >
            Очистити виконані
          </button>
        </div>
      )}
    </section>
  );
}
