import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CalEvent } from "@/lib/dashboard/types";
import { colorFor, DEFAULT_EVENT_TYPES } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import Modal, { ModalHead, useModal } from "../ui/Modal";
import TagField from "../ui/TagField";
import TimeStepper from "./TimeStepper";
import { useDeleteEvent } from "./useDeleteEvent";
import type { EventParams } from "./CalendarView";

type Props = { modal: ReturnType<typeof useModal<EventParams>> };

export default function EventModal({ modal }: Props) {
  return (
    <Modal open={modal.open} onClose={modal.hide}>
      <ModalHead title={modal.params?.id ? "Редагувати план" : "Новий план"} onClose={modal.hide} />
      {modal.n > 0 && <EventForm key={modal.n} params={modal.params!} onDone={modal.hide} />}
    </Modal>
  );
}

function EventForm({ params, onDone }: { params: EventParams; onDone: () => void }) {
  const { state, update, toast } = useApp();
  const deleteEvent = useDeleteEvent();
  const [event] = useState(() => state.events[params.date]?.find((e) => e.id === params.id));
  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(params.date);
  const [time, setTime] = useState(event?.time ?? "");
  const [endTime, setEndTime] = useState(event?.endTime ?? "");
  const [type, setType] = useState(event?.type ?? "");
  const [color, setColor] = useState(colorFor(event?.type || "Інше", state.eventTypeColors));
  const [location, setLocation] = useState(event?.location ?? "");
  const [note, setNote] = useState(event?.note ?? "");
  const [reminderAt, setReminderAt] = useState(event?.reminderAt ?? "");
  const titleInput = useRef<HTMLInputElement>(null);
  const noteInput = useRef<HTMLTextAreaElement>(null);

  const usedTypes = Object.values(state.events).flat().map((e) => e.type ?? "").filter(Boolean);
  const types = [...new Set([...DEFAULT_EVENT_TYPES, ...usedTypes])];

  useEffect(() => {
    const timer = setTimeout(() => titleInput.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    const area = noteInput.current!;
    area.style.height = "auto";
    if (note) area.style.height = `${area.scrollHeight}px`;
  }, [note]);

  function save() {
    if (!title.trim()) return titleInput.current?.focus();
    const key = date || params.date;
    const finalType = type.trim() || "Інше";
    const fields = {
      title: title.trim(),
      time,
      endTime,
      type: finalType,
      location: location.trim(),
      note: note.trim(),
      reminderAt,
    };
    update((s) => {
      const events = { ...s.events };
      const id = event?.id ?? s.eventIdCounter;
      const saved: CalEvent = { id, ...fields };
      if (event && key === params.date) {
        events[key] = events[key].map((e) => (e.id === id ? saved : e));
      } else {
        // A new event, or one moved to another day.
        if (event) events[params.date] = events[params.date].filter((e) => e.id !== id);
        events[key] = [...(events[key] ?? []), saved];
      }
      return {
        events,
        eventTypeColors: { ...s.eventTypeColors, [finalType]: color },
        eventIdCounter: event ? s.eventIdCounter : id + 1,
      };
    });
    onDone();
    toast("План збережено");
  }

  return (
    <>
      <div className="field">
        <label>Що плануєш?</label>
        <input ref={titleInput} type="text" placeholder="Наприклад, Зустріч з командою" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label>Дата</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="field-row">
        <TimeStepper label="Початок" value={time} onChange={setTime} />
        <TimeStepper label="Кінець" value={endTime} onChange={setEndTime} />
      </div>
      <TagField
        label="Тип"
        placeholder="Наприклад, Робота"
        emptyText="Немає збережених типів"
        value={type}
        options={types}
        color={color}
        colorOf={(t) => colorFor(t, state.eventTypeColors)}
        onChange={setType}
        onColorChange={setColor}
      />
      <div className="field">
        <label>Локація</label>
        <input type="text" placeholder="Наприклад, офіс або посилання на дзвінок" value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      <div className="field">
        <label>Нотатка</label>
        <textarea ref={noteInput} className="autogrow-textarea" placeholder="Додаткові деталі про подію..." value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div className="field">
        <label>
          Нагадування <span className="field-hint-inline">(поки лише зберігається — реальна відправка на email буде пізніше)</span>
        </label>
        <input type="datetime-local" value={reminderAt} onChange={(e) => setReminderAt(e.target.value)} />
      </div>
      <div className="modal-actions">
        {event && (
          <button
            type="button"
            className="btn btn-danger-ghost"
            onClick={() => {
              onDone();
              deleteEvent(params.date, event.id);
            }}
          >
            Видалити
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={save}>Зберегти</button>
      </div>
    </>
  );
}
