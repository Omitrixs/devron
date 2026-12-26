import ConversationView from '../components/conversation/ConversationView';
import EmptyState from '../components/conversation/EmptyState';
import MessageInput from '../components/input/MessageInput';
import AppShell from './AppShell';

function App() {
  return (
    <AppShell>
      <main className="flex min-h-0 flex-1 flex-col">
        <ConversationView>
          <EmptyState />
        </ConversationView>
      </main>

      <MessageInput />
    </AppShell>
  );
}

export default App;
