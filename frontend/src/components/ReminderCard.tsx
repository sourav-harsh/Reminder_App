import clsx from 'clsx';
import { Pencil, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  dayBadge,
  formatTime,
  hostOf,
  relativeLabel,
  urgencyOf,
  type Urgency,
} from '../lib/date';
import type { Reminder } from '../types';
import { ChannelChip } from './ChannelChip';

const BADGE_TONES: Record<Urgency, string> = {
  overdue: 'bg-danger-subtle text-danger',
  today: 'bg-warning-subtle text-warning',
  tomorrow: 'bg-accent-subtle text-accent',
  soon: 'bg-info-subtle text-info',
  later: 'bg-bg-subtle text-fg-muted',
};

const STATUS_TONES: Record<string, string> = {
  SENT: 'text-success',
  FAILED: 'text-danger',
  PENDING: 'text-fg-subtle',
  ARCHIVED: 'text-fg-subtle',
};

export function ReminderCard({
  reminder,
  onEdit,
  onDelete,
  onSendNow,
}: {
  reminder: Reminder;
  onEdit: () => void;
  onDelete: () => void;
  onSendNow: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const badge = dayBadge(reminder.reminderDate);
  const urgency = urgencyOf(reminder.reminderDate);
  const host = hostOf(reminder.metadata?.url);
  const note = typeof reminder.metadata?.note === 'string' ? reminder.metadata.note : '';
  const tags = Array.isArray(reminder.metadata?.tags)
    ? (reminder.metadata.tags as unknown[])
    : [];

  return (
    <li className="group rounded-xl border border-border bg-surface p-2.5 transition-colors hover:border-border-strong">
      <div className="flex gap-2.5">
        <div
          className={clsx(
            'flex size-10 shrink-0 flex-col items-center justify-center rounded-lg',
            BADGE_TONES[urgency],
          )}
        >
          <span className="text-sm font-semibold leading-none">{badge.day}</span>
          <span className="mt-0.5 text-[9px] font-medium leading-none">{badge.month}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1">
            <p
              className="min-w-0 flex-1 truncate text-xs font-semibold text-fg"
              title={reminder.title}
            >
              {reminder.title}
            </p>

            {confirming ? (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={onDelete}
                  className="rounded-md bg-danger px-1.5 py-0.5 text-[10px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-md px-1.5 py-0.5 text-[10px] font-medium text-fg-muted hover:text-fg"
                >
                  No
                </button>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={onSendNow}
                  aria-label="Send now"
                  title="Send now"
                  className="grid size-5 place-items-center rounded text-fg-subtle hover:bg-bg-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  <Send className="size-3" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label="Edit reminder"
                  title="Edit"
                  className="grid size-5 place-items-center rounded text-fg-subtle hover:bg-bg-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  <Pencil className="size-3" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  aria-label="Delete reminder"
                  title="Delete"
                  className="grid size-5 place-items-center rounded text-fg-subtle hover:bg-danger-subtle hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  <Trash2 className="size-3" aria-hidden />
                </button>
              </div>
            )}
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-fg-muted">
            <span className={clsx('font-medium', STATUS_TONES[reminder.status])}>
              {relativeLabel(reminder.reminderDate)}
            </span>
            <span aria-hidden>·</span>
            <span>{formatTime(reminder.reminderTime)}</span>
            {reminder.status !== 'PENDING' && (
              <>
                <span aria-hidden>·</span>
                <span className={clsx('font-medium', STATUS_TONES[reminder.status])}>
                  {reminder.status === 'SENT' ? 'Sent' : 'Failed'}
                </span>
              </>
            )}
          </div>

          {(host || note || tags.length > 0) && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {host && (
                <span className="max-w-[140px] truncate rounded bg-bg-subtle px-1.5 py-0.5 text-[10px] text-fg-muted">
                  {host}
                </span>
              )}
              {note && (
                <span className="max-w-[160px] truncate rounded bg-bg-subtle px-1.5 py-0.5 text-[10px] text-fg-muted">
                  {note}
                </span>
              )}
              {tags.slice(0, 2).map((tag) => (
                <span
                  key={String(tag)}
                  className="rounded bg-accent-subtle px-1.5 py-0.5 text-[10px] text-accent"
                >
                  #{String(tag)}
                </span>
              ))}
            </div>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-1">
            {reminder.channels.map((channel) => (
              <ChannelChip key={channel} channel={channel} />
            ))}
            {reminder.status === 'FAILED' && reminder.lastError && (
              <span className="min-w-0 truncate text-[10px] text-danger" title={reminder.lastError}>
                {reminder.lastError}
              </span>
            )}
        </div>
      </div>
    </div>
    </li>
  );
}