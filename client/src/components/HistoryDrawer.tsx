import { Check, Copy, Folder, Lock, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { WebFolder } from '../types/file';
import {
  buildShareUrl,
  formatBytes,
  formatExpiryRemaining,
} from '../utils/fileHelpers';

interface HistoryDrawerProps {
  isOpen: boolean;
  folders: WebFolder[];
  onClose: () => void;
  onSelectFolder: (folder: WebFolder) => void;
  onDeleteFolder: (folderId: string) => void;
  onCopy: (text: string, label?: string) => void;
}

export function HistoryDrawer({
  isOpen,
  folders,
  onClose,
  onSelectFolder,
  onDeleteFolder,
  onCopy,
}: HistoryDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-[420px] flex-col border-l border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 shadow-[-20px_0_60px_rgba(0,0,0,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
          <h3
            id="history-drawer-title"
            className="font-serif text-xl font-semibold text-[var(--text-primary)]"
          >
            Мои веб-папки
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Закрыть"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {folders.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Сохранённых папок пока нет
              </p>
              <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                Созданные ссылки появятся здесь для быстрого доступа.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {folders.map((folder) => {
                const totalBytes = folder.files.reduce((sum, f) => sum + f.size, 0);
                const firstName =
                  folder.files[0]?.name ??
                  (folder.isCollaborative ? 'Пустая общая папка' : 'Без файлов');
                const url = buildShareUrl(folder);
                return (
                  <li
                    key={folder.id}
                    onClick={() => {
                      onSelectFolder(folder);
                      onClose();
                    }}
                    className="group cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <Folder className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-link)]" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {firstName}
                            {folder.files.length > 1 && (
                              <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                                +{folder.files.length - 1}
                              </span>
                            )}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--text-muted)] tabular-nums">
                            <span className="font-mono">{formatBytes(totalBytes)}</span>
                            <span aria-hidden="true">·</span>
                            <span>Ещё {formatExpiryRemaining(folder.expiresAt)}</span>
                            {folder.hasPassword && (
                              <>
                                <span aria-hidden="true">·</span>
                                <Lock className="inline h-3 w-3 text-[var(--accent-link)]" />
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onCopy(url, 'Ссылка скопирована');
                            setCopiedId(folder.id);
                            window.setTimeout(() => setCopiedId(null), 1500);
                          }}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                          aria-label="Скопировать ссылку"
                        >
                          {copiedId === folder.id ? (
                            <Check className="h-3.5 w-3.5 text-[var(--accent-link)]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFolder(folder.id)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-rose-500"
                          aria-label="Удалить папку"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
