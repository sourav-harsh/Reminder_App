import clsx from 'clsx';
import { Hash, MessageCircle } from 'lucide-react';
import type { Channel } from '../types';

const META: Record<Channel, { label: string; Icon: typeof Hash }> = {
  WHATSAPP: { label: 'WhatsApp', Icon: MessageCircle },
  DISCORD: { label: 'Discord', Icon: Hash },
};

export function ChannelChip({
  channel,
  muted = false,
  className,
}: {
  channel: Channel;
  muted?: boolean;
  className?: string;
}) {
  const { label, Icon } = META[channel];
  return (
    <span
      title={label}
      className={clsx(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium',
        muted
          ? 'bg-bg-subtle text-fg-subtle'
          : 'bg-accent-subtle text-accent',
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  );
}