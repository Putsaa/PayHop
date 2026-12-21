export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-600">
          Memuat daftar bank dan tarif rute transfer...
        </p>
        <div className="h-8 w-72 max-w-full rounded-lg bg-slate-200/70" />
        <div className="h-4 w-96 max-w-full rounded bg-slate-200/50" />
      </div>

      <div className="h-11 w-full rounded-lg border border-slate-200 bg-white" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] lg:gap-8">
        <div className="h-[420px] rounded-xl border border-slate-200 bg-white" />
        <div className="space-y-3">
          <div className="h-12 border-b border-slate-200" />
          <div className="h-44 rounded-xl border border-slate-200 bg-white" />
          <div className="h-36 rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}
