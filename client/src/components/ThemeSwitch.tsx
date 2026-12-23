import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types/file';

interface ThemeSwitchProps {
  theme: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}

const MODES: { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Светлая тема', Icon: Sun },
  { value: 'dark', label: 'Тёмная тема', Icon: Moon },
  { value: 'system', label: 'Системная тема', Icon: Monitor },
];

export function ThemeSwitch({ theme, onChange }: ThemeSwitchProps) {
  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] p-1 backdrop-blur-md"
      role="radiogroup"
      aria-label="Выбор темы оформления"
    >
      {MODES.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => onChange(value)}
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 ${
              active
                ? 'bg-[var(--surface-elevated)] text-[var(--accent-link)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
