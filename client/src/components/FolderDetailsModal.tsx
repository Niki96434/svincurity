import { Check, Copy, Lock, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ExpiryHours, WebFolder } from '../types/file';
import {
  EXPIRY_HOURS_OPTIONS,
  formatBytes,
  formatExpiryRemaining,
} from '../utils/fileHelpers';

interface FolderDetailsModalProps {
  isOpen: boolean;
  folder: WebFolder;
  onClose: () => void;
  onExpiryChange: (hours: ExpiryHours) => void;
  onSetPassword: (password: string) => void;
  onCopy: (text: string, label?: string) => void;
  onDeleteFolder: () => void;
}

export function FolderDetailsModal({
  isOpen,
  folder,
  onClose,
  onExpiryChange,
  onSetPassword,
  onCopy,
  onDeleteFolder,
}: FolderDetailsModalProps) {
  const [passwordDraft, setPasswordDraft] = useState(folder.passwordHint ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPasswordDraft(folder.passwordHint ?? '');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, folder.passwordHint, onClose]);

  if (!isOpen) return null;

  const totalBytes = folder.files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-modal-title"
    >
      <div
        className="w-full max-w-[520px] rounded-[24px] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.48)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              id="details-modal-title"
              className="font-serif text-2xl font-semibold text-[var(--text-primary)]"
            >
              Подробнее о веб-папке
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
              {folder.files.length} файл(ов) · {formatBytes(totalBytes)} · Удаление через{' '}
              {formatExpiryRemaining(folder.expiresAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Закрыть"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Expiry selector */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
            Срок автоудаления
          </p>
          <div className="grid grid-cols-5 gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-muted)] p-1">
            {EXPIRY_HOURS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onExpiryChange(opt.value)}
                className={`cursor-pointer rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  folder.expiryHours === opt.value
                    ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Password protection */}
        <div className="mt-5">
          <label
            htmlFor="folder-password-input"
            className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]"
          >
            <Lock className="h-3.5 w-3.5 text-[var(--accent-link)]" />
            <span>Пароль на доступ (необязательно)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="folder-password-input"
              type="password"
              value={passwordDraft}
              onChange={(e) => setPasswordDraft(e.target.value)}
              placeholder={folder.hasPassword ? '•••••••• (задан)' : 'Оставьте пустым без пароля'}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onSetPassword(passwordDraft)}
              className="shrink-0 cursor-pointer rounded-xl bg-[var(--accent-solid)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-solid-hover)]"
            >
              Сохранить
            </button>
          </div>
        </div>

        {/* Checksums */}
        {folder.files.length > 0 && (
          <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-link)]" />
              <span>Контрольные суммы SHA-256</span>
            </p>
            <ul className="max-h-36 space-y-2 overflow-y-auto pr-1">
              {folder.files.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                      {item.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                      {item.sha256}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onCopy(item.sha256, 'SHA-256 скопирован');
                      setCopiedId(item.id);
                      window.setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                    aria-label={`Скопировать SHA-256 для ${item.name}`}
                  >
                    {copiedId === item.id ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent-link)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={onDeleteFolder}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-rose-400/50 hover:text-rose-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Удалить веб-папку</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}
