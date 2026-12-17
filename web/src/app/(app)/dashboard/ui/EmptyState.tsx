import { useApp } from "../context";

export default function EmptyState({ title, sub }: { title: string; sub: string }) {
  const { state } = useApp();
  return (
    <div className="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 3h9l5 5v13H6z" />
        <path d="M14 3v5h5" />
      </svg>
      <span>{title}</span>
      {state.prefs.hints && <p>{sub}</p>}
    </div>
  );
}
