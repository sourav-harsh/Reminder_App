import clsx from 'clsx';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className={clsx(
        'grid size-7 place-items-center rounded-md text-fg-muted',
        'transition-colors hover:bg-bg-subtle hover:text-fg',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
      )}
    >
      {isDark ? (
        <Sun className="size-4 transition-transform duration-200" aria-hidden />
      ) : (
        <Moon className="size-4 transition-transform duration-200" aria-hidden />
      )}
    </button>
  );
}