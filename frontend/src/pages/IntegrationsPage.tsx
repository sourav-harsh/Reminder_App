import { AlertTriangle, Check, Hash, Link2, MessageCircle, RefreshCw, Unlink } from 'lucide-react';
import { useState } from 'react';
import { QrPanel } from '../components/QrPanel';
import { StatusPill } from '../components/StatusPill';
import {
  useDisconnectDiscord,
  useDisconnectWhatsapp,
  useIntegrations,
  useMeta,
  useRefreshWhatsappQr,
  useSaveDiscord,
  useTestDiscord,
} from '../hooks/useIntegrations';
import { ApiClientError } from '../lib/apiClient';

const INPUT =
  'w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-fg ' +
  'placeholder:text-fg-subtle focus:border-accent focus:outline-none ' +
  'focus:ring-2 focus:ring-[var(--ring)]';

const PRIMARY =
  'inline-flex items-center justify-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 ' +
  'text-[11px] font-semibold text-accent-fg transition-opacity hover:opacity-90 ' +
  'disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]';

const GHOST =
  'inline-flex items-center justify-center gap-1 rounded-lg border border-border px-2.5 ' +
  'py-1.5 text-[11px] font-medium text-fg-muted transition-colors hover:bg-bg-subtle ' +
  'hover:text-fg disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-[var(--ring)]';

type Notice = { tone: 'success' | 'error'; text: string } | null;

export function IntegrationsPage({ onGoToDashboard: _onGoToDashboard }: { onGoToDashboard: () => void }) {
  const { data, isLoading, isError, refetch } = useIntegrations();
  const { data: meta } = useMeta();

  const refreshQr = useRefreshWhatsappQr();
  const disconnectWhatsapp = useDisconnectWhatsapp();
  const saveDiscord = useSaveDiscord();
  const testDiscord = useTestDiscord();
  const disconnectDiscord = useDisconnectDiscord();

  const [webhook, setWebhook] = useState('');
  const [channelLabel, setChannelLabel] = useState('');
  const [notice, setNotice] = useState<Notice>(null);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setNotice(null);
    try {
      await action();
      setNotice({ tone: 'success', text: success });
    } catch (error) {
      setNotice({
        tone: 'error',
        text:
          error instanceof ApiClientError
            ? error.message
            : 'Something went wrong. Is the backend running?',
      });
    }
  };

  const whatsapp = data?.whatsapp;
  const discord = data?.discord;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-3 pb-2 pt-2.5">
        <h1 className="text-xs font-semibold text-fg">Integrations</h1>
        <p className="text-[10px] text-fg-subtle">
          Link at least one channel before saving a reminder.
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 pb-3">
        {notice && (
          <div
            className={
              notice.tone === 'success'
                ? 'flex items-start gap-1.5 rounded-lg bg-success-subtle px-2.5 py-1.5 text-[10px] text-success'
                : 'flex items-start gap-1.5 rounded-lg bg-danger-subtle px-2.5 py-1.5 text-[10px] text-danger'
            }
          >
            {notice.tone === 'success' ? (
              <Check className="mt-0.5 size-3 shrink-0" aria-hidden />
            ) : (
              <AlertTriangle className="mt-0.5 size-3 shrink-0" aria-hidden />
            )}
            <span className="min-w-0 flex-1">{notice.text}</span>
          </div>
        )}

        {isError && (
          <div className="rounded-lg border border-border bg-surface px-3 py-3 text-center">
            <p className="text-[11px] text-fg">Could not load integrations.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 rounded-lg border border-border px-2.5 py-1 text-[11px] text-fg hover:bg-bg-subtle"
            >
              Try again
            </button>
          </div>
        )}

        {/* ---------------- WhatsApp ---------------- */}
        <section className="rounded-xl border border-border bg-surface p-3">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-success-subtle text-success">
              <MessageCircle className="size-3.5" aria-hidden />
            </span>
            <h2 className="flex-1 text-[11px] font-semibold text-fg">WhatsApp</h2>
            {whatsapp && <StatusPill status={whatsapp.status} />}
          </div>

          <div className="mt-2.5">
            {isLoading && <div className="skeleton h-24 rounded-lg" />}

            {whatsapp?.status === 'CONNECTED' && (
              <div className="space-y-2">
                <p className="text-[11px] text-fg-muted">
                  Linked to{' '}
                  <span className="font-medium text-fg">
                    {String(whatsapp.config?.phoneNumber ?? 'your account')}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    run(() => disconnectWhatsapp.mutateAsync(), 'WhatsApp disconnected.')
                  }
                  className={GHOST}
                >
                  <Unlink className="size-3" aria-hidden />
                  Disconnect
                </button>
              </div>
            )}

            {whatsapp?.status === 'QR_PENDING' && whatsapp.qrCode && (
              <div className="space-y-2">
                <QrPanel value={whatsapp.qrCode} />
                <ol className="list-inside list-decimal space-y-0.5 text-[10px] leading-snug text-fg-muted">
                  <li>Open WhatsApp on your phone.</li>
                  <li>Go to Settings → Linked devices.</li>
                  <li>Tap “Link a device” and scan this code.</li>
                </ol>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      run(() => refreshQr.mutateAsync(), 'New QR code ready to scan.')
                    }
                    className={GHOST}
                  >
                    <RefreshCw className="size-3" aria-hidden />
                    Refresh QR
                  </button>
                  <span className="text-[10px] text-fg-subtle">Checking status…</span>
                </div>
              </div>
            )}

            {whatsapp && !['CONNECTED', 'QR_PENDING'].includes(whatsapp.status) && (
              <div className="space-y-2">
                <p className="text-[10px] leading-snug text-fg-muted">
                  {whatsapp.status === 'EXPIRED'
                    ? 'That QR code expired. Generate a new one to finish linking.'
                    : 'Link WhatsApp by scanning a QR code with your phone.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    run(
                      () => refreshQr.mutateAsync(),
                      'QR code ready. Scan it from WhatsApp → Linked devices.',
                    )
                  }
                  className={PRIMARY}
                >
                  <Link2 className="size-3" aria-hidden />
                  Link WhatsApp
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ---------------- Discord ---------------- */}
        <section className="rounded-xl border border-border bg-surface p-3">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-info-subtle text-info">
              <Hash className="size-3.5" aria-hidden />
            </span>
            <h2 className="flex-1 text-[11px] font-semibold text-fg">Discord</h2>
            {discord && <StatusPill status={discord.status} />}
          </div>

          <div className="mt-2.5 space-y-2">
            {discord?.status === 'CONNECTED' && (
              <div className="space-y-2">
                <p className="text-[11px] text-fg-muted">
                  Webhook saved for{' '}
                  <span className="font-medium text-fg">
                    {String(discord.config?.channelLabel ?? '#general')}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      run(() => testDiscord.mutateAsync(), 'Test message sent to Discord.')
                    }
                    className={GHOST}
                  >
                    <Check className="size-3" aria-hidden />
                    Send test
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      run(() => disconnectDiscord.mutateAsync(), 'Discord disconnected.')
                    }
                    className={GHOST}
                  >
                    <Unlink className="size-3" aria-hidden />
                    Disconnect
                  </button>
                </div>
              </div>
            )}

            {discord?.status !== 'CONNECTED' && (
              <div className="space-y-2">
                <p className="text-[10px] leading-snug text-fg-muted">
                  Paste the Incoming Webhook URL from the channel settings.
                </p>
                <input
                  type="url"
                  value={webhook}
                  onChange={(e) => setWebhook(e.target.value)}
                  placeholder="https://discord.com/api/webhooks/..."
                  className={INPUT}
                />
                <input
                  type="text"
                  value={channelLabel}
                  onChange={(e) => setChannelLabel(e.target.value)}
                  placeholder="Channel label (optional, e.g. #reminders)"
                  className={INPUT}
                />
                <button
                  type="button"
                  disabled={!webhook.trim()}
                  onClick={() =>
                    run(
                      () => saveDiscord.mutateAsync({ webhookUrl: webhook, channelLabel }),
                      'Discord channel linked. Test message sent.',
                    )
                  }
                  className={PRIMARY}
                >
                  <Link2 className="size-3" aria-hidden />
                  Save webhook
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {meta && (
        <footer className="border-t border-border bg-surface px-3 py-1.5 text-[9px] text-fg-subtle">
          Server {meta.serverZone} · reminders in {meta.businessZone}
        </footer>
      )}
    </div>
  );
}