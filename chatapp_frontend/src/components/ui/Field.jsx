export function Field({
  label,
  hint,
  error,
  rightSlot,
  multiline = false,
  className = '',
  inputClassName = '',
  ...props
}) {
  const Control = multiline ? 'textarea' : 'input';

  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-sm font-medium text-[var(--chatapp-text)]">
          {label}
        </span>
      ) : null}
      <div className="flex gap-2">
        <Control
          className={`min-h-10 w-full rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-3 py-2 text-sm text-[var(--chatapp-text)] outline-none transition focus:border-[var(--chatapp-primary)] focus:ring-2 focus:ring-[var(--chatapp-primary)]/20 ${
            multiline ? 'resize-y' : ''
          } ${inputClassName}`}
          {...props}
        />
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
      {hint ? <p className="text-xs text-[var(--chatapp-subtext)]">{hint}</p> : null}
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </label>
  );
}
