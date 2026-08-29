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
        <span className="block text-sm font-medium text-slate-700">
          {label}
        </span>
      ) : null}
      <div className="flex gap-2">
        <Control
          className={`min-h-10 w-full rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:bg-white ${
            multiline ? 'resize-y' : ''
          } ${inputClassName}`}
          {...props}
        />
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
      {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </label>
  );
}
