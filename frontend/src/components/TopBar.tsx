import clsx from 'clsx';
import { Bell, Plug } from 'lucide-react';
import type { Page } from '../types';
import { ThemeToggle } from './ThemeToggle';

const PAGES: { id: Page; label: string; Icon: typeof Bell }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: Bell },
  { id: 'integrations', label: 'Integrations', Icon: Plug },
];

function PageToggle({
  page,
  onChange,
}: {
  page: Page;
  onChange: (next: Page) => void;
}) {
  const index = PAGES.findIndex((item) => item.id === page);

  return (
    <div
      role="tablist"
      aria-label="Page"
      className="relative flex flex-1 rounded-lg bg-bg-subtle p-0.5"
    >
      {/* Sliding thumb */}
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-surface shadow-sm transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {PAGES.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={page === id}
          onClick={() => onChange(id)}
          className={clsx(
            'relative z-10 flex flex-1 items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
            page === id ? 'text-fg' : 'text-fg-muted hover:text-fg',
          )}
        >
          <Icon className="size-3" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}

export function TopBar({
  page,
  onPageChange,
}: {
  page: Page;
  onPageChange: (next: Page) => void;
}) {
  return (
    <header className="flex items-center gap-2 border-b border-border bg-surface px-3 py-2">
      <div className="flex items-center gap-1.5">
        <span className="grid size-6 place-items-center rounded-md bg-accent text-accent-fg">
          <Bell className="size-3.5" aria-hidden />
        </span>
        <span className="text-xs font-semibold tracking-tight text-fg">ReminderApp</span>
      </div>

      <PageToggle page={page} onChange={onPageChange} />
      <ThemeToggle />
    </header>
  );
}