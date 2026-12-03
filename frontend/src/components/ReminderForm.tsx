import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { AlertTriangle, ArrowLeft, Check, Hash, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ApiClientError } from '../lib/apiClient';
import { todayInputValue } from '../lib/date';
import type { Channel, Integrations, Reminder } from '../types';
import { useCreateReminder, useUpdateReminder } from '../hooks/useReminders';

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(160, 'Keep the title under 160 characters.'),
  url: z
    .string()
    .trim()
    .refine((value) => value === '' || /^https?:\/\/\S+$/i.test(value), {
      message: 'Enter a full URL, e.g. https://example.com',
    }),
  note: z.string().trim().max(500, 'Keep the note under 500 characters.'),
  reminderDate: z.string().min(1, 'Pick a date.'),
  reminderTime: z.string().min(1, 'Pick a time.'),
  channels: z
    .array(z.enum(['WHATSAPP', 'DISCORD']))
    .min(1, 'Pick at least one channel.'),
});

type FormValues = z.infer<typeof schema>;

const INPUT =
  'w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-fg ' +
  'placeholder:text-fg-subtle focus:border-accent focus:outline-none ' +
  'focus:ring-2 focus:ring-[var(--ring)]';

const CHANNELS: { id: Channel; label: string; Icon: typeof Hash }[] = [
  { id: 'WHATSAPP', label: 'WhatsApp', Icon: MessageCircle },
  { id: 'DISCORD', label: 'Discord', Icon: Hash },
];

export function ReminderForm({
  reminder,
  integrations,
  onClose,
  onSaved,
  onGoToIntegrations,
}: {
  reminder?: Reminder;
  integrations: Integrations | null;
  onClose: () => void;
  onSaved: () => void;
  onGoToIntegrations: () => void;
}) {
  const isEdit = Boolean(reminder);
  const anyLinked = integrations?.anyLinked ?? false;
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const [topError, setTopError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: reminder?.title ?? '',
      url: typeof reminder?.metadata?.url === 'string' ? reminder.metadata.url : '',
      note: typeof reminder?.metadata?.note === 'string' ? reminder.metadata.note : '',
      reminderDate: reminder?.reminderDate ?? todayInputValue(),
      reminderTime: reminder?.reminderTime ?? '09:00',
      channels: reminder?.channels ?? [],
    },
  });

  const pending = createReminder.isPending || updateReminder.isPending;

  const onSubmit = form.handleSubmit(async (values) => {
    setTopError(null);
    const metadata: Record<string, unknown> = {};
    const url = values.url.trim();
    const note = values.note.trim();
    if (url) {
      metadata.url = url;
    }
    if (note) {
      metadata.note = note;
    }

    try {
      if (reminder) {
        await updateReminder.mutateAsync({
          id: reminder.id,
          input: {
            title: values.title.trim(),
            metadata,
            reminderDate: values.reminderDate,
            reminderTime: values.reminderTime,
            channels: values.channels,
            version: reminder.version,
          },
        });
      } else {
        await createReminder.mutateAsync({
          title: values.title.trim(),
          metadata,
          reminderDate: values.reminderDate,
          reminderTime: values.reminderTime,
          channels: values.channels,
        });
      }
      onSaved();
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.isNoLinkedChannel) {
          setTopError('Link WhatsApp or Discord first, then you can save this reminder.');
        } else {
          setTopError(error.message);
        }
        Object.entries(error.fieldErrors).forEach(([field, message]) => {
          form.setError(field as keyof FormValues, { message });
        });
      } else {
        setTopError('Could not reach the server. Is the backend running?');
      }
    }
  });

  const toggleChannel = (channel: Channel) => {
    const current = form.getValues('channels');
    const next = current.includes(channel)
      ? current.filter((item) => item !== channel)
      : [...current, channel];
    form.setValue('channels', next, { shouldValidate: true });
  };

  const channelError = form.formState.errors.channels?.message;

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-bg">
      <header className="flex items-center gap-2 border-b border-border bg-surface px-2 py-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="grid size-7 place-items-center rounded-md text-fg-muted hover:bg-bg-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <ArrowLeft className="size-4" aria-hidden />
        </button>
        <h2 className="flex-1 text-xs font-semibold text-fg">
          {isEdit ? 'Edit reminder' : 'New reminder'}
        </h2>
      </header>

      <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
          {(topError || !anyLinked) && (
            <div className="flex items-start gap-2 rounded-lg bg-warning-subtle px-2.5 py-2 text-warning">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1 text-[11px] leading-snug">
                <p>{topError ?? 'Link WhatsApp or Discord first to save a reminder.'}</p>
                {!anyLinked && (
                  <button
                    type="button"
                    onClick={onGoToIntegrations}
                    className="mt-1 font-semibold underline underline-offset-2 hover:opacity-80"
                  >
                    Go to Integrations →
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="title" className="mb-1 block text-[11px] font-medium text-fg-muted">
              Title
            </label>
            <input
              id="title"
              autoFocus
              className={INPUT}
              placeholder="Pay the electricity bill"
              {...form.register('title')}
            />
            {form.formState.errors.title && (
              <p className="mt-1 text-[10px] text-danger">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="url" className="mb-1 block text-[11px] font-medium text-fg-muted">
              URL <span className="font-normal text-fg-subtle">(optional)</span>
            </label>
            <input
              id="url"
              className={INPUT}
              placeholder="https://github.com/notifications"
              {...form.register('url')}
            />
            {form.formState.errors.url && (
              <p className="mt-1 text-[10px] text-danger">
                {form.formState.errors.url.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="note" className="mb-1 block text-[11px] font-medium text-fg-muted">
              Note <span className="font-normal text-fg-subtle">(optional)</span>
            </label>
            <textarea
              id="note"
              rows={2}
              className={clsx(INPUT, 'resize-none')}
              placeholder="Anything else worth remembering"
              {...form.register('note')}
            />
            {form.formState.errors.note && (
              <p className="mt-1 text-[10px] text-danger">
                {form.formState.errors.note.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor="reminderDate"
                className="mb-1 block text-[11px] font-medium text-fg-muted"
              >
                Date
              </label>
              <input
                id="reminderDate"
                type="date"
                min={todayInputValue()}
                className={INPUT}
                {...form.register('reminderDate')}
              />
              {form.formState.errors.reminderDate && (
                <p className="mt-1 text-[10px] text-danger">
                  {form.formState.errors.reminderDate.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="reminderTime"
                className="mb-1 block text-[11px] font-medium text-fg-muted"
              >
                Time
              </label>
              <input
                id="reminderTime"
                type="time"
                className={INPUT}
                {...form.register('reminderTime')}
              />
              {form.formState.errors.reminderTime && (
                <p className="mt-1 text-[10px] text-danger">
                  {form.formState.errors.reminderTime.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <span className="mb-1 block text-[11px] font-medium text-fg-muted">
              Send via
            </span>
            <div className="flex gap-2">
              {CHANNELS.map(({ id, label, Icon }) => {
                const selected = form.watch('channels').includes(id);
                const linked = id === 'WHATSAPP'
                  ? integrations?.whatsapp.linked
                  : integrations?.discord.linked;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleChannel(id)}
                    className={clsx(
                      'flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
                      selected
                        ? 'border-accent bg-accent-subtle text-accent'
                        : 'border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg',
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                    {label}
                    {!linked && (
                      <span className="size-1.5 rounded-full bg-warning" title="Not linked" />
                    )}
                  </button>
                );
              })}
            </div>
            {channelError && <p className="mt-1 text-[10px] text-danger">{channelError}</p>}
          </div>
        </div>

        <footer className="flex items-center gap-2 border-t border-border bg-surface px-3 py-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-fg-muted hover:bg-bg-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <Check className="size-3.5" aria-hidden />
            {pending ? 'Saving…' : isEdit ? 'Save changes' : 'Create reminder'}
          </button>
        </footer>
      </form>
    </div>
  );
}