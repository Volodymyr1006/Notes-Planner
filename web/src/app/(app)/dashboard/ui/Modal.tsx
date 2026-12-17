import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

/** `n` changes on every opening: use it as a `key` to get a fresh form each time.
    The params stay after closing so the fade-out still has content to show. */
export function useModal<P = undefined>() {
  const [modal, setModal] = useState<{ open: boolean; n: number; params?: P }>({ open: false, n: 0 });
  const show = useCallback((params?: P) => setModal((m) => ({ open: true, n: m.n + 1, params })), []);
  const hide = useCallback(() => setModal((m) => ({ ...m, open: false })), []);
  return { ...modal, show, hide };
}

type Props = {
  open: boolean;
  onClose: () => void;
  className?: string;
  boxClassName?: string;
  children: React.ReactNode;
};

export default function Modal({ open, onClose, className = "", boxClassName = "", children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return createPortal(
    <div
      className={`modal-overlay ${className}${open ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal ${boxClassName}`}>{children}</div>
    </div>,
    document.body,
  );
}

export function ModalHead({ title, onClose, actions }: { title: string; onClose: () => void; actions?: React.ReactNode }) {
  const close = (
    <button type="button" className="modal-close" aria-label="Закрити" onClick={onClose}>
      <Icon name="close" />
    </button>
  );
  return (
    <div className="modal-head">
      <h3>{title}</h3>
      {actions ? <div className="modal-head-actions">{actions}{close}</div> : close}
    </div>
  );
}
