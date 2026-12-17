type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error: string;
  value: string;
  clearLabel: string;
  onClear: () => void;
  ref?: React.Ref<HTMLInputElement>;
};

export default function TextField({ label, error, clearLabel, onClear, ...input }: Props) {
  return (
    <div className={`input-wrap${error ? " error" : ""}`}>
      <label htmlFor={input.id}>{label}</label>
      <div className="field">
        <input {...input} />
        <button type="button" className="clear-email" aria-label={clearLabel} onClick={onClear}>
          <svg className="icon icon-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <p className="error-text" role="alert">{error}</p>
    </div>
  );
}
