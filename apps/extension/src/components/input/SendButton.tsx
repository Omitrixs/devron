import { ArrowUp } from 'lucide-react';

interface SendButtonProps {
  disabled?: boolean;
}

function SendButton({ disabled = false }: SendButtonProps) {
  return (
    <button
      type="button"
      aria-label="Send message"
      title="Send message"
      disabled={disabled}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-background transition-colors duration-150 hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40"
    >
      <ArrowUp size={19} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

export default SendButton;
