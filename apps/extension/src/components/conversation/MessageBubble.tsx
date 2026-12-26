interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
}

function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <article
      aria-label={isUser ? 'Your message' : 'DEVRON response'}
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'rounded-br-md bg-surface-elevated text-text-primary'
            : 'rounded-bl-md border border-border bg-surface text-text-secondary'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{content}</p>
      </div>
    </article>
  );
}

export default MessageBubble;
