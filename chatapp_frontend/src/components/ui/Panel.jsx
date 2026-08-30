export function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section
      className={`rounded-xl border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] shadow-[var(--chatapp-shadow-sm)] ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-[var(--chatapp-border)] px-4 py-3">
          <div>
            {title && (
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--chatapp-text)]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-sm text-[var(--chatapp-subtext)]">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}
