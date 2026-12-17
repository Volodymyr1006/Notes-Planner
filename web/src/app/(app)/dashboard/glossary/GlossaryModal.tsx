import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Priority, Term, TermImage } from "@/lib/dashboard/types";
import { colorFor, hexAlpha, NO_CATEGORY, PALETTE, PRIORITY, readAndResizeImage, sanitizeHtml } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import Icon from "../ui/Icon";
import Modal, { ModalHead, useModal } from "../ui/Modal";
import TagField from "../ui/TagField";
import ImageGallery from "./ImageGallery";
import SelectionToolbar from "./SelectionToolbar";
import type { TermParams } from "./GlossaryView";

type Props = { modal: ReturnType<typeof useModal<TermParams>>; categories: string[] };

export default function GlossaryModal({ modal, categories }: Props) {
  const { state } = useApp();
  const term = state.glossary.find((t) => t.id === modal.params?.id);
  return (
    <Modal open={modal.open} onClose={modal.hide} boxClassName="modal-lg">
      <ModalHead title={modal.params?.id ? "Редагувати термін" : "Новий термін"} onClose={modal.hide} />
      {modal.n > 0 && <TermForm key={modal.n} term={term} open={modal.open} categories={categories} onDone={modal.hide} />}
    </Modal>
  );
}

type FormProps = { term?: Term; open: boolean; categories: string[]; onDone: () => void };

function TermForm({ term, open, categories, onDone }: FormProps) {
  const { state, update, toast } = useApp();
  const [name, setName] = useState(term?.term ?? "");
  const [category, setCategory] = useState(term?.category ?? "");
  const [color, setColor] = useState(term?.category ? colorFor(term.category, state.categoryColors) : PALETTE[0]);
  const [priority, setPriority] = useState<Priority>(term?.priority ?? "medium");
  const [images, setImages] = useState<TermImage[]>(term?.images ?? []);
  const [empty, setEmpty] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const initialHtml = useRef(term?.explanationHtml ?? "");

  // A class instead of CSS :empty, because an erased editor often keeps a <br>.
  const checkEmpty = () => setEmpty(!editor.current?.textContent?.trim());

  useLayoutEffect(() => {
    editor.current!.innerHTML = initialHtml.current;
    checkEmpty();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => nameInput.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!confirmDelete) return;
    const timer = setTimeout(() => setConfirmDelete(false), 5000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  async function addImages(files: Iterable<File>) {
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const src = await readAndResizeImage(file, 900);
        const probe = new Image();
        probe.src = src;
        await probe.decode();
        const width = Math.max(140, Math.min(probe.naturalWidth, 320));
        setImages((list) => [...list, { id: `img${crypto.randomUUID()}`, src, width }]);
      } catch {
        toast("Не вдалося завантажити зображення");
      }
    }
  }

  const dropHandlers = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: React.DragEvent) => {
      setDragOver(false);
      if (!e.dataTransfer.files.length) return;
      e.preventDefault();
      addImages(e.dataTransfer.files);
    },
  };

  function save() {
    if (!name.trim()) return nameInput.current?.focus();
    const finalCategory = category.trim() || NO_CATEGORY;
    const fields = {
      term: name.trim(),
      explanationHtml: sanitizeHtml(editor.current!.innerHTML.trim()),
      category: finalCategory,
      priority,
      images,
    };
    update((s) => ({
      categoryColors: { ...s.categoryColors, [finalCategory]: color },
      glossary: term
        ? s.glossary.map((t) => (t.id === term.id ? { ...t, ...fields } : t))
        : [{ id: s.glossaryIdCounter, ...fields, learned: false }, ...s.glossary],
      glossaryIdCounter: term ? s.glossaryIdCounter : s.glossaryIdCounter + 1,
    }));
    onDone();
    toast("Термін збережено");
  }

  function remove() {
    if (!confirmDelete) return setConfirmDelete(true);
    update((s) => ({ glossary: s.glossary.filter((t) => t.id !== term!.id) }));
    onDone();
    toast("Термін видалено");
  }

  return (
    <>
      <div className="modal-body">
        <div className="field field-term-lg">
          <label>Термін</label>
          <input ref={nameInput} type="text" placeholder="Наприклад, API" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="meta-row">
          <TagField
            label="Категорія"
            placeholder="Наприклад, Розробка"
            emptyText="Немає збережених категорій"
            value={category}
            options={categories}
            color={color}
            colorOf={(c) => colorFor(c, state.categoryColors)}
            onChange={setCategory}
            onColorChange={setColor}
          />
          <div className="field">
            <label>Пріоритет</label>
            <div className="priority-picker">
              {PRIORITY.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`priority-btn${priority === p.id ? " selected" : ""}`}
                  style={{ "--pr-color": p.color, "--pr-color-soft": hexAlpha(p.color, 0.16) } as React.CSSProperties}
                  onClick={() => setPriority(p.id)}
                >
                  <span className="dot" />
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="field">
          <div className="editor-label-row">
            <label>Пояснення</label>
            <span className="editor-hint">
              <Icon name="sparkle" size={13} />
              Виділи слово — з&apos;явиться панель форматування
            </span>
          </div>
          <div
            ref={editor}
            className={`rich-editor${empty ? " is-empty" : ""}`}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Пояснення терміна"
            data-placeholder="Поясни своїми словами, щоб легше запам'яталось... Виділи текст, щоб підкреслити чи виділити маркером найважливіше."
            onInput={checkEmpty}
            // A pasted screenshot goes to the gallery, not into the middle of a sentence.
            onPaste={(e) => {
              const file = [...e.clipboardData.items].find((i) => i.type.startsWith("image/"))?.getAsFile();
              if (!file) return;
              e.preventDefault();
              addImages([file]);
            }}
            {...dropHandlers}
          />
        </div>

        <div className="field">
          <div className="editor-label-row">
            <label>Зображення</label>
            <div className="editor-tools">
              <span className="editor-hint">Показуються під текстом, можна плавно змінювати розмір</span>
              <button type="button" className="img-add-btn" title="Додати зображення чи скріншот" onClick={() => fileInput.current?.click()}>
                <Icon name="image" size={13} />
                Зображення
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={(e) => {
                  addImages(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
              />
            </div>
          </div>
          <ImageGallery
            images={images}
            dragOver={dragOver}
            dropHandlers={dropHandlers}
            onRemove={(id) => setImages((list) => list.filter((i) => i.id !== id))}
            onResize={(id, width) => setImages((list) => list.map((i) => (i.id === id ? { ...i, width } : i)))}
          />
        </div>
      </div>

      <div className="modal-actions">
        {term && (
          <button type="button" className={`btn btn-danger-ghost${confirmDelete ? " confirm" : ""}`} onClick={remove}>
            {confirmDelete ? "Точно видалити?" : "Видалити"}
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={save}>Зберегти</button>
      </div>

      <SelectionToolbar editor={editor} enabled={open} />
    </>
  );
}
