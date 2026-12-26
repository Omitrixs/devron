import { useState, type ChangeEvent } from 'react';

import MicrophoneButton from './MicrophoneButton';
import SendButton from './SendButton';

function MessageInput() {
  const [message, setMessage] = useState('');

  const hasMessage = message.trim().length > 0;

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = event.currentTarget;
    const maxHeight = 128;

    setMessage(textarea.value);

    textarea.style.height = 'auto';

    const shouldScroll = textarea.scrollHeight > maxHeight;

    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = shouldScroll ? 'auto' : 'hidden';
  };

  return (
    <div className="shrink-0 border-t border-border bg-background px-4 py-4">
      <div className="flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 transition-colors duration-150 focus-within:border-border-strong">
        <textarea
          aria-label="Ask DEVRON a question"
          placeholder="Ask anything..."
          rows={1}
          value={message}
          onChange={handleMessageChange}
          className="max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-3 text-sm leading-relaxed text-text-primary outline-none placeholder:text-text-muted"
        />

        <MicrophoneButton />

        <SendButton disabled={!hasMessage} />
      </div>

      <p className="mt-2 text-center text-[10px] text-text-muted">
        DEVRON can make mistakes. Verify important information.
      </p>
    </div>
  );
}

export default MessageInput;
