interface ErrorMessageProps {
  message: string;
}

function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div role="alert" className="rounded-lg border border-error/20 bg-error/5 px-4 py-3">
      <p className="text-xs font-medium text-error">Something went wrong</p>

      <p className="mt-1 text-sm leading-relaxed text-text-secondary">{message}</p>
    </div>
  );
}

export default ErrorMessage;
