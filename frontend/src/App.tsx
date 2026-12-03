import { useState } from 'react';
import { TopBar } from './components/TopBar';
import { ReminderForm } from './components/ReminderForm';
import { DashboardPage } from './pages/DashboardPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { useIntegrations } from './hooks/useIntegrations';
import type { Page, Reminder } from './types';

type Overlay = { mode: 'create' } | { mode: 'edit'; reminder: Reminder } | null;

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const { data: integrations } = useIntegrations();

  return (
    <div className="relative flex min-h-96 h-full w-[384px] flex-col overflow-hidden bg-bg">
      <TopBar page={page} onPageChange={setPage} />

      <main className="flex min-h-0 flex-1 flex-col">
        {page === 'dashboard' ? (
          <DashboardPage
            integrations={integrations ?? null}
            onCreate={() => setOverlay({ mode: 'create' })}
            onEdit={(reminder) => setOverlay({ mode: 'edit', reminder })}
            onGoToIntegrations={() => setPage('integrations')}
          />
        ) : (
          <IntegrationsPage onGoToDashboard={() => setPage('dashboard')} />
        )}
      </main>

      {overlay && (
        <ReminderForm
          reminder={overlay.mode === 'edit' ? overlay.reminder : undefined}
          integrations={integrations ?? null}
          onClose={() => setOverlay(null)}
          onSaved={() => setOverlay(null)}
          onGoToIntegrations={() => {
            setOverlay(null);
            setPage('integrations');
          }}
        />
      )}
    </div>
  );
}