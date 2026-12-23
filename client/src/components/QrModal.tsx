import { Check, Copy, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { buildQrMatrix } from '../utils/fileHelpers';

interface QrModalProps {
  isOpen: boolean;
  url: string;
  onClose: () => void;
  onCopy: (text: string, label?: string) => void;
}

export function QrModal({ isOpen, url, onClose, onCopy }: QrModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const matrix = useMemo(() => (isOpen ? buildQrMatrix(url) : []), [isOpen, url]);

  if (!isOpen) return null;

  const handleCopy = () => {
    onCopy(url, 'Ссылка скопирована');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div
        className="w-full max-w-[360px] rounded-[24px] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-center shadow-[0_28px_80px_rgba(0,0,0,0.48)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3
            id="qr-modal-title"
            className="font-serif text-xl font-semibold text-[var(--text-primary)]"
          >
            QR-код ссылки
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

        <div className="mx-auto mt-6 inline-block rounded-2xl border border-[var(--border-hairline)] bg-white p-4 shadow-sm">
          <svg
            viewBox="0 0 21 21"
            className="h-48 w-48"
            role="img"
            aria-label="QR-код для скачивания"
          >
            <rect width="21" height="21" fill="#ffffff" />
            {matrix.map((row, r) =>
              row.map((cell, c) =>
                cell ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c}
                    y={r}
                    width="1"
                    height="1"
                    fill="#1d1426"
                  />
                ) : null
              )
            )}
          </svg>
        </div>

        <p className="mt-4 truncate font-mono text-xs text-[var(--text-muted)]">
          {url}
        </p>

        <button
          type="button"
          onClick={handleCopy}
          className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent-solid)] px-4 py-3 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-solid-hover)]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Копировать ссылку</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
