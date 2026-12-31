import ConversationView from '../components/conversation/ConversationView';
import EmptyState from '../components/conversation/EmptyState';
import MessageInput from '../components/input/MessageInput';
import ApiHealthCheck from '../components/dev/ApiHealthCheck';
import AppShell from './AppShell';

function App() {
  return (
    <AppShell>
      <main className="flex min-h-0 flex-1 flex-col">
        <ConversationView>
          <EmptyState />
        </ConversationView>
      </main>

      {import.meta.env.DEV && <ApiHealthCheck />}

      <MessageInput />
    </AppShell>
  );
}

export default App;
