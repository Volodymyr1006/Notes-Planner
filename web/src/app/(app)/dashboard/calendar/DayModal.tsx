import { byTime, eventTimeRange } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import EmptyState from "../ui/EmptyState";
import Icon from "../ui/Icon";
import Modal, { ModalHead, useModal } from "../ui/Modal";
import { Location, usePillStyle } from "./EventPill";

type Props = {
  modal: ReturnType<typeof useModal<string>>;
  onOpenEvent: (date: string, id: number) => void;
  onAdd: (date: string) => void;
};

/** Events of one day, plus a button to add another. */
export default function DayModal({ modal, onOpenEvent, onAdd }: Props) {
  const { state } = useApp();
  const pillStyle = usePillStyle();
  const date = modal.params;
  const events = [...((date && state.events[date]) || [])].sort(byTime);
  const title = date
    ? new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long" }).format(new Date(`${date}T00:00:00`))
    : "День";

  return (
    <Modal open={modal.open} onClose={modal.hide}>
      <ModalHead title={title} onClose={modal.hide} />
      <div className="day-modal-list">
        {events.map((event) => (
          <div key={event.id} className="day-modal-ev" style={pillStyle(event)} onClick={() => onOpenEvent(date!, event.id)}>
            <div className="dme-time">{eventTimeRange(event) || "—"}</div>
            <div className="dme-main">
              <div className="dme-title">{event.title}</div>
              {event.location && <Location className="dme-loc" text={event.location} />}
            </div>
          </div>
        ))}
      </div>
      {events.length === 0 && (
        <EmptyState title="На цей день ще нічого не заплановано" sub="Натисни «Нова подія» нижче, щоб додати перший план." />
      )}
      <button className="btn btn-primary" style={{ width: "100%", marginTop: 16 }} onClick={() => onAdd(date!)}>
        <Icon name="plus" size={15} />
        Нова подія
      </button>
    </Modal>
  );
}
