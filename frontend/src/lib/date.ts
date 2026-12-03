/** Date helpers. Reminder dates are plain `YYYY-MM-DD` wall-clock strings. */

export type Urgency = 'overdue' | 'today' | 'tomorrow' | 'soon' | 'later';

export function todayInputValue(): string {
  return toInputValue(new Date());
}

export function toInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses `YYYY-MM-DD` as a *local* date (never UTC - that shifts the day). */
export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dayDiff(value: string, from: Date = new Date()): number {
  const target = startOfDay(parseLocalDate(value)).getTime();
  const base = startOfDay(from).getTime();
  return Math.round((target - base) / 86_400_000);
}

export function urgencyOf(value: string): Urgency {
  const diff = dayDiff(value);
  if (diff < 0) {
    return 'overdue';
  }
  if (diff === 0) {
    return 'today';
  }
  if (diff === 1) {
    return 'tomorrow';
  }
  if (diff <= 7) {
    return 'soon';
  }
  return 'later';
}

export function relativeLabel(value: string): string {
  const diff = dayDiff(value);
  if (diff < 0) {
    return `${Math.abs(diff)}d overdue`;
  }
  if (diff === 0) {
    return 'Today';
  }
  if (diff === 1) {
    return 'Tomorrow';
  }
  if (diff <= 7) {
    return `In ${diff} days`;
  }
  return parseLocalDate(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
}

/** `09:05` -> `9:05 AM` */
export function formatTime(value: string): string {
  const [hoursRaw, minutesRaw] = value.split(':');
  const hours = Number(hoursRaw);
  const minutes = minutesRaw ?? '00';
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${minutes} ${suffix}`;
}

export function dayBadge(value: string): { day: string; month: string } {
  const date = parseLocalDate(value);
  return {
    day: `${date.getDate()}`.padStart(2, '0'),
    month: date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(),
  };
}

/** Hostname for a metadata URL, or null. */
export function hostOf(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }
  try {
    return new URL(value).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}