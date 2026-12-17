import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Term } from "@/lib/dashboard/types";
import { colorFor, NO_CATEGORY, priorityInfo, stripHtml } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import { collapse } from "../ui/collapse";
import EmptyState from "../ui/EmptyState";
import Icon from "../ui/Icon";
import { useModal } from "../ui/Modal";
import GlossaryModal from "./GlossaryModal";
import ReviewModal from "./ReviewModal";

export type TermParams = { id: number | null };

const SORTS = { default: "Спочатку нові", az: "За алфавітом (А-Я)", za: "За алфавітом (Я-А)" };
type Sort = keyof typeof SORTS;

type Props = { active: boolean; modal: ReturnType<typeof useModal<TermParams>> };

export default function GlossaryView({ active, modal }: Props) {
  const { state, update } = useApp();
  const review = useModal<number[]>();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [sort, setSort] = useState<Sort>("default");
  const [sortOpen, setSortOpen] = useState(false);
  const [grouped, setGrouped] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const button = toggle.current?.querySelector<HTMLButtonElement>("button.active");
    if (!button || !indicator.current) return;
    indicator.current.style.width = `${button.offsetWidth}px`;
    indicator.current.style.left = `${button.offsetLeft}px`;
  }, [grouped, active]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!sortRef.current?.contains(e.target as Node)) setSortOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const categories = [...new Set(state.glossary.map((t) => t.category).filter(Boolean))].sort();
  const colorOf = (name: string) => colorFor(name, state.categoryColors);

  const items = state.glossary.filter((t) => {
    if (category !== "all" && t.category !== category) return false;
    if (onlyUnlearned && t.learned) return false;
    return !query || `${t.term} ${stripHtml(t.explanationHtml)}`.toLowerCase().includes(query);
  });
  if (sort !== "default") items.sort((a, b) => a.term.localeCompare(b.term, "uk") * (sort === "az" ? 1 : -1));

  const scoped = category === "all" ? state.glossary : state.glossary.filter((t) => t.category === category);
  const learned = scoped.filter((t) => t.learned).length;

  function toggleLearned(term: Term, row: HTMLElement) {
    const apply = () =>
      update((s) => ({ glossary: s.glossary.map((t) => (t.id === term.id ? { ...t, learned: !term.learned } : t)) }));
    // With the "unlearned only" filter the row is about to disappear.
    if (onlyUnlearned && !term.learned) collapse(row, apply);
    else apply();
  }

  const row = (term: Term, index: number) => {
    const priority = priorityInfo(term.priority);
    const name = term.category || NO_CATEGORY;
    return (
      <div
        key={term.id}
        className={`term-row${term.learned ? " learned" : ""}`}
        style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
        onClick={() => modal.show({ id: term.id })}
      >
        <span className="priority-flag" style={{ background: priority.flag }} title={`Пріоритет: ${priority.label}`} />
        <span className="t-term">{term.term}</span>
        <span className="t-expl" dangerouslySetInnerHTML={{ __html: term.explanationHtml }} />
        <span className="t-cat">
          <span className="category-pill"><span className="dot" style={{ background: colorOf(name) }} />{name}</span>
          <span className="category-pill"><span className="dot" style={{ background: priority.color }} />{priority.label}</span>
          {!!term.images?.length && (
            <span className="img-count-badge" title={`Зображень: ${term.images.length}`}>
              <Icon name="image" size={11} />
              {term.images.length}
            </span>
          )}
          <button
            type="button"
            className={`term-learn-toggle${term.learned ? " learned" : ""}`}
            title={term.learned ? "Позначити невивченим" : "Позначити вивченим"}
            onClick={(e) => {
              e.stopPropagation();
              toggleLearned(term, e.currentTarget.closest<HTMLElement>(".term-row")!);
            }}
          >
            <Icon name="check" />
          </button>
        </span>
      </div>
    );
  };

  const groups = [...new Set(items.map((t) => t.category || NO_CATEGORY))].sort();

  return (
    <>
      <section className={`view${active ? " active" : ""}`}>
        <div className="glossary-toolbar">
          <div className="search-box">
            <Icon name="search" />
            <input type="text" placeholder="Пошук за терміном чи поясненням..." onChange={(e) => setQuery(e.target.value.trim().toLowerCase())} />
          </div>
          <div className="view-toggle" ref={toggle}>
            <span className="view-toggle-indicator" ref={indicator} />
            <button className={grouped ? "" : "active"} onClick={() => setGrouped(false)}>Всі терміни</button>
            <button className={grouped ? "active" : ""} onClick={() => setGrouped(true)}>За категорією</button>
          </div>
          <div className={`sort-combo${sortOpen ? " open" : ""}`} ref={sortRef}>
            <button type="button" className="sort-combo-toggle" aria-label="Сортування" onClick={() => setSortOpen(!sortOpen)}>
              <span>{SORTS[sort]}</span>
              <Icon name="down" />
            </button>
            <ul className="sort-suggest">
              {(Object.keys(SORTS) as Sort[]).map((key) => (
                <li
                  key={key}
                  className={key === sort ? "active" : ""}
                  onClick={() => {
                    setSort(key);
                    setSortOpen(false);
                  }}
                >
                  {SORTS[key]}
                </li>
              ))}
            </ul>
          </div>
          <button className="btn-icon" id="reviewBtn" title="Повторити терміни" onClick={() => review.show(items.map((t) => t.id))}>
            <Icon name="repeat" />
          </button>
        </div>

        <div className="glossary-progress">
          <div className="glossary-progress-label">
            {learned} з {scoped.length} вивчено{category === "all" ? "" : ` у категорії «${category}»`}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${scoped.length ? Math.round((learned / scoped.length) * 100) : 0}%` }} />
          </div>
        </div>

        <div className="chip-row">
          <button className={`chip${category === "all" ? " active" : ""}`} onClick={() => setCategory("all")}>Всі категорії</button>
          <button className={`chip${onlyUnlearned ? " active" : ""}`} onClick={() => setOnlyUnlearned(!onlyUnlearned)}>Тільки невивчені</button>
          {categories.map((name) => (
            <button key={name} className={`chip${category === name ? " active" : ""}`} onClick={() => setCategory(name)}>
              <span className="swatch" style={{ background: colorOf(name) }} />
              {name}
            </button>
          ))}
        </div>

        <div className="glossary-list">
          {!grouped && items.map(row)}
          {grouped &&
            groups.map((name) => {
              const members = items.filter((t) => (t.category || NO_CATEGORY) === name);
              return (
                <div key={name} className="glossary-group">
                  <div className="glossary-group-head">
                    <span className="dot" style={{ background: colorOf(name) }} />
                    <h4>{name}</h4>
                    <span className="n">{members.length}</span>
                  </div>
                  <div className="glossary-list">{members.map(row)}</div>
                </div>
              );
            })}
        </div>

        {state.glossary.length === 0 && (
          <EmptyState title="Глосарій порожній" sub="Додай перший термін кнопкою «Термін» вгорі, щоб почати поповнювати свій словник." />
        )}
        {state.glossary.length > 0 && items.length === 0 && (
          <EmptyState title="Нічого не знайдено" sub="Спробуй інший запит або скинь фільтр категорії." />
        )}
      </section>

      <GlossaryModal modal={modal} categories={categories} />
      <ReviewModal modal={review} onlyUnlearned={onlyUnlearned} />
    </>
  );
}
