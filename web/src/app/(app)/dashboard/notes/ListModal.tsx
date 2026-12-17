import { useEffect, useRef, useState } from "react";
import { useApp } from "../context";
import Modal, { ModalHead, type useModal } from "../ui/Modal";

type Props = { modal: ReturnType<typeof useModal<undefined>>; onCreated: () => void };

export default function ListModal({ modal, onCreated }: Props) {
  return (
    <Modal open={modal.open} onClose={modal.hide}>
      <ModalHead title="Новий список" onClose={modal.hide} />
      {modal.n > 0 && <ListForm key={modal.n} onDone={modal.hide} onCreated={onCreated} />}
    </Modal>
  );
}

function ListForm({ onDone, onCreated }: { onDone: () => void; onCreated: () => void }) {
  const { update, toast } = useApp();
  const [name, setName] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return input.current?.focus();
        update((s) => ({
          lists: [...s.lists, { id: s.listIdCounter, name: name.trim(), items: [] }],
          activeListId: s.listIdCounter,
          listIdCounter: s.listIdCounter + 1,
        }));
        onDone();
        onCreated();
        toast("Список створено");
      }}
    >
      <div className="field">
        <label>Назва списку</label>
        <input ref={input} type="text" placeholder="Наприклад, Покупки" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="modal-actions">
        <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Створити</button>
      </div>
    </form>
  );
}
