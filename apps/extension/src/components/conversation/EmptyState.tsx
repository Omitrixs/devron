function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-elevated">
        <span className="text-xl font-semibold tracking-widest text-brand">D</span>
      </div>

      <h1 className="max-w-sm text-xl font-semibold tracking-tight text-text-primary">
        Intelligence Beyond Browsing.
      </h1>

      <p className="mt-3 max-w-xs text-sm leading-relaxed text-text-secondary">
        Your intelligent companion for exploring, researching, and understanding information on the
        web.
      </p>

      <p className="mt-6 text-xs text-text-muted">Your next discovery starts here.</p>
    </div>
  );
}

export default EmptyState;
