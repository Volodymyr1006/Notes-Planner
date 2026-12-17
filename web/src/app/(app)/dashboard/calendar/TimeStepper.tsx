import { formatMinutes, parseTime } from "@/lib/dashboard/utils";
import Icon from "../ui/Icon";

type Props = { label: string; value: string; onChange: (value: string) => void };

/** Arrows step by 5 minutes; an exact time can also be typed. */
export default function TimeStepper({ label, value, onChange }: Props) {
  const step = (direction: number) => {
    const current = parseTime(value);
    onChange(formatMinutes((current ?? -direction * 5) + direction * 5));
  };
  const normalize = () => {
    const minutes = parseTime(value);
    onChange(minutes === null ? "" : formatMinutes(minutes));
  };

  return (
    <div className="field">
      <label>{label}</label>
      <div className="time-stepper">
        <button type="button" className="time-stepper-btn" tabIndex={-1} aria-label="Раніше" onClick={() => step(-1)}>
          <Icon name="left" />
        </button>
        <input
          type="text"
          className="time-stepper-input"
          placeholder="--:--"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={normalize}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        <button type="button" className="time-stepper-btn" tabIndex={-1} aria-label="Пізніше" onClick={() => step(1)}>
          <Icon name="right" />
        </button>
      </div>
    </div>
  );
}
