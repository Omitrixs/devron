import { Mic } from 'lucide-react';

interface MicrophoneButtonProps {
  disabled?: boolean;
}

function MicrophoneButton({ disabled = false }: MicrophoneButtonProps) {
  return (
    <button
      type="button"
      aria-label="Start voice recording"
      title="Start voice recording"
      disabled={disabled}
      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-secondary transition-colors duration-150 hover:border-brand/40 hover:bg-surface-interactive hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Mic size={19} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

export default MicrophoneButton;
