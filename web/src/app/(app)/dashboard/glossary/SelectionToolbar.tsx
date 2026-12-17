import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../context";
import Icon from "../ui/Icon";
import { applyFormat, type Format } from "./formatting";

type Props = { editor: RefObject<HTMLDivElement | null>; enabled: boolean };

function selectionIn(editor: HTMLElement | null) {
  const selection = window.getSelection();
  if (!editor || !selection || !selection.rangeCount || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  return editor.contains(range.commonAncestorContainer) ? range : null;
}

/** Floating toolbar above the selected text in the explanation editor. */
export default function SelectionToolbar({ editor, enabled }: Props) {
  const { toast } = useApp();
  const bar = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    const onChange = () => {
      const rect = selectionIn(editor.current)?.getBoundingClientRect();
      if (!rect || (!rect.width && !rect.height)) return setPosition(null);
      // Keep the toolbar inside narrow screens.
      const half = (bar.current?.offsetWidth || 200) / 2 + 8;
      const left = Math.min(Math.max(rect.left + rect.width / 2, half), window.innerWidth - half);
      setPosition({ left, top: rect.top - 10 });
    };
    document.addEventListener("selectionchange", onChange);
    return () => document.removeEventListener("selectionchange", onChange);
  }, [editor]);

  function run(command: Format | "copy") {
    const range = selectionIn(editor.current);
    if (!range) return;
    if (command === "copy") {
      navigator.clipboard
        .writeText(range.toString())
        .then(() => toast("Текст скопійовано"))
        .catch(() => toast("Не вдалося скопіювати"));
    } else {
      applyFormat(editor.current!, command, range);
    }
    window.getSelection()?.removeAllRanges();
    setPosition(null);
  }

  const button = (command: Format | "copy", title: string, content: React.ReactNode) => (
    <button type="button" title={title} onClick={() => run(command)}>{content}</button>
  );

  return createPortal(
    <div
      ref={bar}
      className={`selection-toolbar${enabled && position ? " show" : ""}`}
      style={position ?? undefined}
      // Keeps the text selected while clicking a button.
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="st-row">
        {button("bold", "Жирний (B)", <b>B</b>)}
        {button("underline", "Підкреслити (U)", <u>U</u>)}
        <span className="sep" />
        {button("highlight", "Виділити маркером", <Icon name="marker" size={15} />)}
        {button("clear", "Прибрати форматування", <Icon name="clear" size={14} />)}
        {button("copy", "Скопіювати виділений текст", <Icon name="copy" size={14} />)}
      </div>
    </div>,
    document.body,
  );
}
