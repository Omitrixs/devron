import AppHeader from '../components/layout/AppHeader';

interface AppShellProps {
  children: React.ReactNode;
}

function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-text-primary">
      <AppHeader />

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

export default AppShell;
