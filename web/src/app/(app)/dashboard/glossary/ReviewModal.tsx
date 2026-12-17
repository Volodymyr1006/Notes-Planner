import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { colorFor, NO_CATEGORY, priorityInfo } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import Icon from "../ui/Icon";
import Modal, { ModalHead, useModal } from "../ui/Modal";

type Props = { modal: ReturnType<typeof useModal<number[]>>; onlyUnlearned: boolean };

export default function ReviewModal({ modal, onlyUnlearned }: Props) {
  return (
    <Modal open={modal.open} onClose={modal.hide} className="review-modal">
      <ModalHead title="Повторення термінів" onClose={modal.hide} />
      {modal.n > 0 && <Cards key={modal.n} initial={modal.params!} open={modal.open} onlyUnlearned={onlyUnlearned} />}
    </Modal>
  );
}

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function Cards({ initial, open, onlyUnlearned }: { initial: number[]; open: boolean; onlyUnlearned: boolean }) {
  const { state, update, toast } = useApp();
  const [ids, setIds] = useState(initial);
  const [position, setPosition] = useState({ index: 0, turn: 0 });
  const card = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const slide = useRef(0);
  const animating = useRef(false);

  const term = state.glossary.find((t) => t.id === ids[position.index]);
  const flip = () => card.current?.classList.toggle("flipped");

  /* The old card is cloned and slides away while the real one,
     already showing the next term, slides in from the other side. */
  function go(step: number) {
    if (animating.current || !ids.length || !card.current) return;
    animating.current = true;
    const clone = card.current.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    clone.classList.add("flip-card-clone");
    viewport.current!.appendChild(clone);
    slide.current = step;
    setPosition((p) => ({ index: (p.index + step + ids.length) % ids.length, turn: p.turn + 1 }));
  }

  useLayoutEffect(() => {
    const step = slide.current;
    const element = card.current;
    if (!step || !element) return;
    slide.current = 0;
    element.classList.add("no-anim");
    element.classList.remove("flipped", "pos-left", "pos-right");
    element.classList.add(step > 0 ? "pos-right" : "pos-left");
    void element.offsetWidth; // the start position must not animate
    element.classList.remove("no-anim");
    const clone = viewport.current?.querySelector(".flip-card-clone");
    setTimeout(() => {
      clone?.classList.add(step > 0 ? "pos-left" : "pos-right");
      element.classList.remove("pos-left", "pos-right");
    }, 20);
    setTimeout(() => {
      clone?.remove();
      animating.current = false;
    }, 380);
  }, [position.turn]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === " " || e.key === "Enter") flip();
      else return;
      e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function mark(learned: boolean) {
    if (!term) return;
    update((s) => ({ glossary: s.glossary.map((t) => (t.id === term.id ? { ...t, learned } : t)) }));
    if (!learned || !onlyUnlearned) return go(1);
    const rest = ids.filter((id) => id !== term.id);
    setIds(rest);
    setPosition((p) => ({ ...p, index: p.index >= rest.length ? 0 : p.index }));
    card.current?.classList.remove("flipped");
  }

  if (!term) {
    return (
      <div className="review-empty">
        {initial.length
          ? "🎉 Усе вивчено за поточним фільтром!"
          : "Немає термінів для повторення за поточним фільтром. Додай терміни або скинь фільтр."}
      </div>
    );
  }

  const priority = priorityInfo(term.priority);
  const category = term.category || NO_CATEGORY;
  const badges = (
    <div className="badges">
      <span className="category-pill"><span className="dot" style={{ background: colorFor(category, state.categoryColors) }} />{category}</span>
      <span className="category-pill"><span className="dot" style={{ background: priority.color }} />{priority.label}</span>
    </div>
  );

  return (
    <div>
      <div className="review-progress">{position.index + 1} / {ids.length}</div>
      <div className="flip-card-viewport" ref={viewport}>
        <div className="flip-card" ref={card} onClick={flip}>
          <div className="flip-card-inner">
            <div className="flip-face front">
              {badges}
              <h3>{term.term}</h3>
            </div>
            <div className="flip-face back">
              {badges}
              <div id="reviewExplText">
                <div dangerouslySetInnerHTML={{ __html: term.explanationHtml || "Пояснення ще не додане." }} />
                {!!term.images?.length && (
                  <div className="review-gallery">
                    {term.images.map((image) => (
                      <img key={image.id} src={image.src} style={{ width: Math.min(image.width || 160, 180) }} alt="" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flip-hint">Натисни на картку, щоб побачити пояснення</div>
      <div className="review-mark-row">
        <button className="btn-mark still" onClick={() => mark(false)}>
          <Icon name="info" size={15} />
          Ще вчу
        </button>
        <button className="btn-mark known" onClick={() => mark(true)}>
          <Icon name="check" size={15} />
          Знаю
        </button>
      </div>
      <div className="review-controls">
        <button className="btn-icon" id="reviewPrev" title="Попередній" onClick={() => go(-1)}><Icon name="left" /></button>
        <div className="side">
          <button
            className="btn-ghost"
            style={{ padding: "9px 14px", borderRadius: 10, fontSize: 12.5 }}
            onClick={() => {
              setIds(shuffle(ids));
              setPosition((p) => ({ ...p, index: 0 }));
              card.current?.classList.remove("flipped");
              toast("Перемішано");
            }}
          >
            Перемішати
          </button>
        </div>
        <button className="btn-icon" id="reviewNext" title="Наступний" onClick={() => go(1)}><Icon name="right" /></button>
      </div>
    </div>
  );
}
