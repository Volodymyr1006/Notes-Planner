import { colorFor, eventTimeRange } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import Icon from "../ui/Icon";
import Modal, { ModalHead, useModal } from "../ui/Modal";
import { useDeleteEvent } from "./useDeleteEvent";

type Props = {
  modal: ReturnType<typeof useModal<{ date: string; id: number }>>;
  onEdit: (date: string, id: number) => void;
};

/** Short read-only view of an event. */
export default function EventViewModal({ modal, onEdit }: Props) {
  const { state } = useApp();
  const deleteEvent = useDeleteEvent();
  const { date = "", id = 0 } = modal.params ?? {};
  const event = state.events[date]?.find((e) => e.id === id);

  return (
    <Modal open={modal.open} onClose={modal.hide}>
      <ModalHead
        title={event?.title ?? "Подія"}
        onClose={modal.hide}
        actions={
          <>
            <button className="modal-edit-btn" title="Редагувати" aria-label="Редагувати" onClick={() => onEdit(date, id)}>
              <Icon name="pencil" />
            </button>
            <button
              className="modal-delete-btn"
              title="Видалити"
              aria-label="Видалити"
              onClick={() => {
                modal.hide();
                deleteEvent(date, id);
              }}
            >
              <Icon name="trash" />
            </button>
          </>
        }
      />
      <div className="event-view-body">
        {event && eventTimeRange(event) && (
          <div className="ev-view-row"><Icon name="clock" />{eventTimeRange(event)}</div>
        )}
        {event?.type && (
          <div className="ev-view-row">
            <span className="category-pill">
              <span className="dot" style={{ background: colorFor(event.type, state.eventTypeColors) }} />
              {event.type}
            </span>
          </div>
        )}
        {event?.location && <div className="ev-view-row"><Icon name="pin" />{event.location}</div>}
        {event?.note && <div className="ev-view-note">{event.note}</div>}
      </div>
    </Modal>
  );
}
