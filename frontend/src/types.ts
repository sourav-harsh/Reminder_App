export type Page = 'dashboard' | 'integrations';

export type Channel = 'WHATSAPP' | 'DISCORD';

export type ReminderStatus = 'PENDING' | 'SENT' | 'FAILED' | 'ARCHIVED';

export type IntegrationStatus =
  | 'DISCONNECTED'
  | 'QR_PENDING'
  | 'CONNECTED'
  | 'EXPIRED'
  | 'ERROR';

export type DeliveryStatus = 'SUCCESS' | 'FAILED';

export interface DeliveryAttempt {
  channel: Channel;
  status: DeliveryStatus;
  error: string | null;
  attemptedAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  metadata: Record<string, unknown>;
  reminderDate: string;
  reminderTime: string;
  status: ReminderStatus;
  sentAt: string | null;
  attempts: number;
  lastError: string | null;
  channels: Channel[];
  createdAt: string;
  updatedAt: string;
  version: number;
  deliveries: DeliveryAttempt[];
}

export interface ReminderInput {
  title: string;
  metadata: Record<string, unknown>;
  reminderDate: string;
  reminderTime: string;
  channels: Channel[];
}

export interface UpdateReminderInput extends ReminderInput {
  version: number;
}

export interface Integration {
  type: Channel;
  status: IntegrationStatus;
  linked: boolean;
  config: Record<string, unknown>;
  qrCode: string | null;
  qrExpiresAt: string | null;
  verifiedAt: string | null;
  lastCheckedAt: string | null;
}

export interface Integrations {
  whatsapp: Integration;
  discord: Integration;
  anyLinked: boolean;
}

export interface Meta {
  serverZone: string;
  businessZone: string;
  serverTime: string;
  businessTime: string;
  whatsappEnabled: boolean;
  version: string;
}

/** Shape of the backend's RFC-7807-ish error body. */
export interface ApiErrorBody {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}