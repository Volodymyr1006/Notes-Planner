import { useEffect, useRef, useState } from "react";
import { PALETTE } from "@/lib/dashboard/utils";
import Icon from "./Icon";

type Props = {
  label: string;
  placeholder: string;
  emptyText: string;
  value: string;
  options: string[];
  color: string;
  colorOf: (name: string) => string;
  onChange: (value: string) => void;
  onColorChange: (color: string) => void;
};

/** Text input with a suggestion list and a colour picker (categories and event types). */
export default function TagField(props: Props) {
  const { label, value, options, color, colorOf, onChange, onColorChange } = props;
  const [listOpen, setListOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const combo = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLButtonElement>(null);
  const swatches = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!combo.current?.contains(target)) setListOpen(false);
      if (!dot.current?.contains(target) && !swatches.current?.contains(target)) setPaletteOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setListOpen(false);
      setPaletteOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const change = (next: string) => {
    onChange(next);
    // Only an exact match switches the colour, so it does not jump on every letter.
    if (options.includes(next.trim())) onColorChange(colorOf(next.trim()));
  };
  const matches = options.filter((o) => o.toLowerCase().includes(value.trim().toLowerCase()));

  return (
    <div className="field">
      <label>{label}</label>
      <div className="event-type-row">
        <div className={`category-combo${listOpen ? " open" : ""}`} ref={combo}>
          <input
            type="text"
            placeholder={props.placeholder}
            autoComplete="off"
            value={value}
            onFocus={() => setListOpen(true)}
            onChange={(e) => change(e.target.value)}
          />
          <button type="button" className="category-combo-toggle" tabIndex={-1} aria-label="Показати список" onClick={() => setListOpen(!listOpen)}>
            <Icon name="down" />
          </button>
          <ul className="category-suggest">
            {matches.length === 0 && <li className="empty">{props.emptyText}</li>}
            {matches.map((option) => (
              <li
                key={option}
                onClick={() => {
                  change(option);
                  setListOpen(false);
                }}
              >
                <span className="category-pill">
                  <span className="dot" style={{ background: colorOf(option) }} />
                  {option}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          ref={dot}
          className={`type-color-dot${paletteOpen ? " open" : ""}`}
          style={{ "--dot-color": color } as React.CSSProperties}
          title="Обрати колір"
          onClick={() => setPaletteOpen(!paletteOpen)}
        >
          <Icon name="palette" />
        </button>
      </div>
      <div className={`swatches-collapse${paletteOpen ? " open" : ""}`} ref={swatches}>
        <div className="swatches color-picker-swatches">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Колір ${c}`}
              className={`swatch-btn${c === color ? " selected" : ""}`}
              style={{ background: c }}
              onClick={() => {
                onColorChange(c);
                setTimeout(() => setPaletteOpen(false), 150);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
