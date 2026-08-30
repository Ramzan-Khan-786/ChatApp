const TONES = {
  neutral: 'border-[var(--chatapp-border)] bg-[var(--chatapp-hover)] text-[var(--chatapp-subtext)]',
  success: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-300 bg-amber-50 text-amber-700',
  danger: 'border-rose-300 bg-rose-50 text-rose-700',
  info: 'border-sky-300 bg-sky-50 text-sky-700',
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
