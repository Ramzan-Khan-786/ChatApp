export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f2eee6] px-4">
      <div className="flex items-center gap-3 rounded border border-[#c9c1b4] bg-[#fbfaf6] px-4 py-3 text-sm text-slate-700 shadow-sm">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
        <span>{label}</span>
      </div>
    </div>
  );
}
