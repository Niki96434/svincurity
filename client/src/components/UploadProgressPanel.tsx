import {
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  FolderPlus,
  Info,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { WebFolder } from '../types/file';
import { formatBytes, formatExpiryRemaining } from '../utils/fileHelpers';

interface UploadProgressPanelProps {
  folder: WebFolder;
  isUploading: boolean;
  onAddFiles: () => void;
  onAddDirectory: () => void;
  onOpenDetails: () => void;
  onDownloadFile: (fileId: string) => void;
  onRemoveFile: (fileId: string) => void;
  onTogglePassword: () => void;
}

export function UploadProgressPanel({
  folder,
  isUploading,
  onAddFiles,
  onAddDirectory,
  onOpenDetails,
  onDownloadFile,
  onRemoveFile,
  onTogglePassword,
}: UploadProgressPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const totalSize = useMemo(
    () => folder.files.reduce((sum, f) => sum + f.size, 0),
    [folder.files]
  );

  const overallProgress = useMemo(() => {
    if (folder.files.length === 0) return 0;
    const sum = folder.files.reduce((acc, f) => acc + f.progress, 0);
    return Math.min(100, Math.round(sum / folder.files.length));
  }, [folder.files]);

  const currentActiveFile = folder.files.find(
    (f) => f.status === 'uploading' || f.status === 'hashing' || f.status === 'waiting'
  );

  const allDone = folder.files.length > 0 && !isUploading && !currentActiveFile;

  return (
    <div className="w-full rounded-[24px] border border-[var(--border-hairline)] bg-[var(--surface)] p-6 shadow-[0_22px_60px_rgba(18,10,28,0.14)] backdrop-blur-xl sm:p-7 dark:shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
      {/* Header row */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          {folder.isCollaborative ? 'Общая веб-папка' : 'Ход загрузки'}
        </h2>
        {folder.hasPassword && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-link)]">
            <Lock className="h-3.5 w-3.5" />
            <span>Пароль</span>
          </span>
        )}
      </div>

      {/* State 2: Active Progress Bar */}
      {isUploading && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f3a6de] via-[#c79ff6] to-[#8cbcf8] transition-transform duration-150 ease-out"
              style={{
                transform: `scaleX(${Math.max(0.06, overallProgress / 100)})`,
                transformOrigin: 'left center',
              }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
            <span>
              {currentActiveFile?.status === 'hashing'
                ? 'Шифрование SHA-256…'
                : currentActiveFile?.status === 'uploading'
                  ? `Загрузка… ${currentActiveFile.speedMbps ? `${currentActiveFile.speedMbps.toFixed(1)} МБ/с` : ''}`
                  : 'Ожидает'}
            </span>
            <span className="font-mono tabular-nums">{overallProgress}%</span>
          </div>
        </div>
      )}

      {/* State 3: Completed status line */}
      {allDone && (
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-[var(--accent-link)]">
            <Check className="h-4 w-4" />
            <span>Загрузка завершена</span>
          </span>
          <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            {formatBytes(totalSize)}
          </span>
        </div>
      )}

      {/* Empty collaborative folder prompt */}
      {folder.files.length === 0 && !isUploading && (
        <div className="mt-5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/45 px-5 py-8 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Папка пока пуста
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Добавьте файлы сами или отправьте ссылку — другие смогут загружать сюда же.
          </p>
        </div>
      )}

      {/* Files List */}
      {folder.files.length > 0 && (
        <ul className="mt-5 max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
          {folder.files.map((item) => {
            const done = item.status === 'done';
            const isError = item.status === 'error';
            return (
              <li
                key={item.id}
                className="group flex items-center justify-between gap-3 rounded-xl px-1 py-1.5 transition-colors hover:bg-[var(--surface-muted)]/55"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      isError
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                        : done
                          ? 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                          : 'border-[var(--border-strong)] bg-[var(--accent-solid)]/10 text-[var(--accent-link)]'
                    }`}
                  >
                    {isError ? (
                      <AlertCircle className="h-4 w-4 text-rose-500" />
                    ) : done ? (
                      <Check className="h-4 w-4 text-[var(--accent-link)]" />
                    ) : (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
                      <span className="font-mono">{formatBytes(item.size)}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className={isError ? 'text-rose-500' : ''}>
                        {item.status === 'done'
                          ? 'Загружено на сервер'
                          : item.status === 'error'
                            ? item.errorMessage || 'Ошибка загрузки'
                            : item.status === 'hashing'
                              ? 'Шифрование'
                              : item.status === 'uploading'
                                ? `${item.progress}%`
                                : 'Ожидает'}
                      </span>
                    </p>
                  </div>
                </div>

                {done && (
                  <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => onDownloadFile(item.id)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                      aria-label={`Скачать ${item.name}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFile(item.id)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-rose-500"
                      aria-label={`Удалить ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Subtle skeleton waiting row mirroring screenshot 2 when active */}
      {isUploading && folder.files.some((f) => f.status !== 'done') && (
        <div className="mt-3 flex items-center gap-3.5 opacity-45" aria-hidden="true">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-[var(--border-hairline)]" />
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-2/3 rounded-full bg-[var(--border-hairline)]" />
            <div className="h-2 w-1/3 rounded-full bg-[var(--border-hairline)]" />
          </div>
        </div>
      )}

      {/* Add File Split Button (shown in ready state or empty collaborative folder) */}
      {!isUploading && (
        <div ref={menuRef} className="relative mt-6">
          <div className="flex h-[48px] w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]">
            <button
              type="button"
              onClick={onAddFiles}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 text-sm font-semibold transition-colors hover:bg-[var(--surface-muted)]"
            >
              <Plus className="h-4 w-4 text-[var(--accent-link)]" />
              <span>Добавить файл</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Ещё действия с папкой"
              aria-expanded={menuOpen}
              className="flex w-11 shrink-0 cursor-pointer items-center justify-center border-l border-[var(--border-hairline)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {menuOpen && (
            <div className="absolute right-0 bottom-[56px] z-30 w-56 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2 shadow-[0_18px_46px_rgba(0,0,0,0.38)] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onAddFiles();
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                <Upload className="h-4 w-4 text-[var(--accent-link)]" />
                <span>Добавить файлы</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onAddDirectory();
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                <FolderPlus className="h-4 w-4 text-[var(--accent-link)]" />
                <span>Добавить папку</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onTogglePassword();
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                <Lock className="h-4 w-4 text-[var(--accent-link)]" />
                <span>{folder.hasPassword ? 'Изменить пароль' : 'Добавить пароль'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quiet bottom expiry & info bar */}
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-3.5 text-xs text-[var(--text-muted)]">
        <span className="truncate tabular-nums">
          Удаление через {formatExpiryRemaining(folder.expiresAt)} · Без рекламы
        </span>
        <button
          type="button"
          onClick={onOpenDetails}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-link)]"
        >
          <span>Подробнее</span>
          <Info className="h-3.5 w-3.5 text-[var(--accent-link)]" />
        </button>
      </div>
    </div>
  );
}
