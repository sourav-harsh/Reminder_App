import type {
  ApiErrorBody,
  Integrations,
  Integration,
  Meta,
  Reminder,
  ReminderInput,
  UpdateReminderInput,
} from '@/types';
import { getItem, setItem } from './storage';
import { Platform } from 'react-native';

// On Android emulator, localhost is 10.0.2.2
export const DEFAULT_BASE_URL = __DEV__ && Platform.OS === 'android' 
  ? 'https://reminder-app-ar7w.onrender.com/api/v1' 
  : 'https://reminder-app-ar7w.onrender.com/api/v1';
const BASE_URL_KEY = 'baseUrl';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }

  get isNoLinkedChannel(): boolean {
    return this.code === 'NO_LINKED_CHANNEL';
  }
}

export async function getBaseUrl(): Promise<string> {
  const stored = await getItem<string>(BASE_URL_KEY);
  return stored && stored.trim() ? stored.trim() : DEFAULT_BASE_URL;
}

export async function setBaseUrl(url: string): Promise<void> {
  await setItem(BASE_URL_KEY, url.trim());
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = await getBaseUrl();

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let body: ApiErrorBody = {};
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      // non-JSON error body
    }
    throw new ApiClientError(
      response.status,
      body.code ?? 'UNKNOWN',
      body.message ?? `Request failed with HTTP ${response.status}.`,
      body.fieldErrors ?? {},
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const api = {
  listReminders: (): Promise<Reminder[]> => request<Reminder[]>('/reminders'),

  getReminder: (id: string): Promise<Reminder> =>
    request<Reminder>(`/reminders/${id}`),

  createReminder: (input: ReminderInput): Promise<Reminder> =>
    request<Reminder>('/reminders', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateReminder: (id: string, input: UpdateReminderInput): Promise<Reminder> =>
    request<Reminder>(`/reminders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  deleteReminder: (id: string): Promise<void> =>
    request<void>(`/reminders/${id}`, { method: 'DELETE' }),

  sendReminderNow: (id: string): Promise<Reminder> =>
    request<Reminder>(`/reminders/${id}/send-now`, { method: 'POST' }),

  getIntegrations: (): Promise<Integrations> =>
    request<Integrations>('/integrations'),

  refreshWhatsappQr: (): Promise<Integration> =>
    request<Integration>('/integrations/whatsapp/refresh', { method: 'POST' }),

  disconnectWhatsapp: (): Promise<void> =>
    request<void>('/integrations/whatsapp', { method: 'DELETE' }),

  saveDiscord: (webhookUrl: string, channelLabel: string): Promise<Integration> =>
    request<Integration>('/integrations/discord', {
      method: 'PUT',
      body: JSON.stringify({ webhookUrl, channelLabel }),
    }),

  testDiscord: (): Promise<Integration> =>
    request<Integration>('/integrations/discord/test', { method: 'POST' }),

  disconnectDiscord: (): Promise<void> =>
    request<void>('/integrations/discord', { method: 'DELETE' }),

  getMeta: (): Promise<Meta> => request<Meta>('/meta'),
};