export function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section
      className={`rounded border border-[#c9c1b4] bg-[#fbfaf6] shadow-[0_1px_0_rgba(0,0,0,0.04)] ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-[#ddd4c7] px-4 py-3">
          <div>
            {title && (
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-700">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}
