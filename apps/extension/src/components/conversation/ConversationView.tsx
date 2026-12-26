interface ConversationViewProps {
  children: React.ReactNode;
}

function ConversationView({ children }: ConversationViewProps) {
  return (
    <section aria-label="Conversation" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {children}
    </section>
  );
}

export default ConversationView;
