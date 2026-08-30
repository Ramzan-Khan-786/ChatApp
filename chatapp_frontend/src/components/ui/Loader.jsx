export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex h-full items-center justify-center bg-[var(--chatapp-bg)] px-4">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-5 py-4 text-sm text-[var(--chatapp-text)] shadow-[var(--chatapp-shadow-sm)]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--chatapp-subtext)] border-t-transparent" />
        <span>{label}</span>
      </div>
    </div>
  );
}
