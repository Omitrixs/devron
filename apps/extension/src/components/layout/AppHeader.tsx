import BrandMark from './BrandMark';

function AppHeader() {
  return (
    <header className="flex h-[var(--header-height)] shrink-0 items-center justify-between border-b border-border px-4">
      <BrandMark />

      <span className="text-xs font-medium tracking-wide text-text-muted">AI ASSISTANT</span>
    </header>
  );
}

export default AppHeader;
