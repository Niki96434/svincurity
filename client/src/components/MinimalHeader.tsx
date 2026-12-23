interface MinimalHeaderProps {
  onGoHome: () => void;
  onOpenLastUpload: () => void;
  hasLastUpload: boolean;
  historyCount: number;
  onOpenHistory: () => void;
}

export function MinimalHeader({
  onGoHome,
  onOpenLastUpload,
  hasLastUpload,
  historyCount,
  onOpenHistory,
}: MinimalHeaderProps) {
  return (
    <header className="relative z-30 w-full">
      <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-6 px-6 py-5">
        {/* Minimal navigation */}
        <nav className="flex items-center gap-5 sm:gap-7" aria-label="Навигация приложения">
          <button
            type="button"
            onClick={onGoHome}
            className="shrink-0 cursor-pointer whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            Новая загрузка
          </button>
          {hasLastUpload && (
            <button
              type="button"
              onClick={onOpenLastUpload}
              className="shrink-0 cursor-pointer whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              Последняя ссылка
            </button>
          )}
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>Веб-папки</span>
            {historyCount > 0 && (
              <span className="font-mono text-xs tabular-nums text-[var(--accent-link)]">
                {historyCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
