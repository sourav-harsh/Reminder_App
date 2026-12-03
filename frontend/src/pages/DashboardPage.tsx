import { BellOff, Plus, RefreshCw } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ReminderCard } from '../components/ReminderCard';
import {
  useDeleteReminder,
  useReminders,
  useSendReminderNow,
} from '../hooks/useReminders';
import type { Integrations, Reminder } from '../types';

export function DashboardPage({
  integrations,
  onCreate,
  onEdit,
  onGoToIntegrations,
}: {
  integrations: Integrations | null;
  onCreate: () => void;
  onEdit: (reminder: Reminder) => void;
  onGoToIntegrations: () => void;
}) {
  const { data, isLoading, isError, refetch } = useReminders();
  const deleteReminder = useDeleteReminder();
  const sendNow = useSendReminderNow();

  const reminders = data ?? [];
  const anyLinked = integrations?.anyLinked ?? false;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start justify-between gap-2 px-3 pb-2 pt-2.5">
        <div>
          <h1 className="text-xs font-semibold text-fg">Upcoming</h1>
          <p className="text-[10px] text-fg-subtle">
            {isLoading
              ? 'Loading…'
              : `${reminders.length} reminder${reminders.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-accent-fg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <Plus className="size-3.5" aria-hidden />
          New reminder
        </button>
      </div>

      {!anyLinked && !isLoading && (
        <div className="mx-3 mb-2 rounded-lg bg-warning-subtle px-2.5 py-1.5 text-[10px] leading-snug text-warning">
          No channel linked yet.{' '}
          <button
            type="button"
            onClick={onGoToIntegrations}
            className="font-semibold underline underline-offset-2 hover:opacity-80"
          >
            Link WhatsApp or Discord
          </button>{' '}
          to save reminders.
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {isLoading && (
          <div className="space-y-2">
            {[0, 1, 2].map((index) => (
              <div key={index} className="skeleton h-[68px] rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <EmptyState
            Icon={RefreshCw}
            title="Could not load reminders"
            description="Check that the backend is running on localhost:8080."
            action={
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-fg hover:bg-bg-subtle"
              >
                Try again
              </button>
            }
          />
        )}

        {!isLoading && !isError && reminders.length === 0 && (
          <EmptyState
            Icon={BellOff}
            title="Nothing scheduled"
            description="Create a reminder and it will be delivered on WhatsApp or Discord."
            action={
              <button
                type="button"
                onClick={onCreate}
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-[11px] font-semibold text-accent-fg hover:opacity-90"
              >
                <Plus className="size-3.5" aria-hidden />
                New reminder
              </button>
            }
          />
        )}

        {!isLoading && !isError && reminders.length > 0 && (
          <ul className="space-y-2">
            {reminders.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onEdit={() => onEdit(reminder)}
                onDelete={() => deleteReminder.mutate(reminder.id)}
                onSendNow={() => sendNow.mutate(reminder.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}