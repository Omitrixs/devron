interface SourceItemProps {
  title: string;
  url: string;
  domain: string;
}

function SourceItem({ title, url, domain }: SourceItemProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-w-0 items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 transition-colors duration-150 hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-elevated text-xs font-semibold text-brand">
        ↗
      </span>

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs font-medium text-text-primary group-hover:text-brand">
          {title}
        </span>

        <span className="mt-0.5 truncate text-[11px] text-text-muted">{domain}</span>
      </span>
    </a>
  );
}

export default SourceItem;
