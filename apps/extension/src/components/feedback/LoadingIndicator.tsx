interface LoadingIndicatorProps {
  label?: string;
}

function LoadingIndicator({ label = 'DEVRON is thinking' }: LoadingIndicatorProps) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 px-1 py-3">
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="size-1.5 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />
        <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:150ms] motion-reduce:animate-none" />
        <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:300ms] motion-reduce:animate-none" />
      </span>

      <span className="text-xs text-text-muted">{label}</span>
    </div>
  );
}

export default LoadingIndicator;
