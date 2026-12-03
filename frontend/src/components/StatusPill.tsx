import clsx from 'clsx';
import type { IntegrationStatus } from '../types';

const LABELS: Record<IntegrationStatus, string> = {
  CONNECTED: 'Linked',
  QR_PENDING: 'Scan to link',
  EXPIRED: 'QR expired',
  ERROR: 'Needs attention',
  DISCONNECTED: 'Not linked',
};

const TONES: Record<IntegrationStatus, string> = {
  CONNECTED: 'bg-success-subtle text-success',
  QR_PENDING: 'bg-warning-subtle text-warning',
  EXPIRED: 'bg-warning-subtle text-warning',
  ERROR: 'bg-danger-subtle text-danger',
  DISCONNECTED: 'bg-bg-subtle text-fg-subtle',
};

const DOTS: Record<IntegrationStatus, string> = {
  CONNECTED: 'bg-success',
  QR_PENDING: 'bg-warning',
  EXPIRED: 'bg-warning',
  ERROR: 'bg-danger',
  DISCONNECTED: 'bg-fg-subtle',
};

export function StatusPill({
  status,
  className,
}: {
  status: IntegrationStatus;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium',
        TONES[status],
        className,
      )}
    >
      <span className={clsx('size-1.5 rounded-full', DOTS[status])} />
      {LABELS[status]}
    </span>
  );
}