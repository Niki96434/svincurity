import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  QrCode,
} from 'lucide-react';
import { useState } from 'react';
import type { WebFolder } from '../types/file';
import { buildShareUrl } from '../utils/fileHelpers';

interface ShareReadyPanelProps {
  folder: WebFolder;
  onCopy: (text: string, label?: string) => void;
  onOpenQr: () => void;
  onOpenPreview: () => void;
  onStartNew: () => void;
}

export function ShareReadyPanel({
  folder,
  onCopy,
  onOpenQr,
  onOpenPreview,
  onStartNew,
}: ShareReadyPanelProps) {
  const [copied, setCopied] = useState(false);
  const fullUrl = buildShareUrl(folder);
  const hashIndex = fullUrl.indexOf('#');
  const baseUrl = hashIndex >= 0 ? fullUrl.slice(0, hashIndex) : fullUrl;
  const fragmentPart = hashIndex >= 0 ? fullUrl.slice(hashIndex) : '';

  const handleCopy = () => {
    onCopy(fullUrl, 'Ссылка скопирована');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex w-full flex-col justify-center">
      {/* Heading echoing screenshot 3 */}
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-7 w-7 shrink-0 text-[var(--accent-link)]" />
        <h1 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-semibold leading-tight tracking-tight text-[var(--text-primary)]">
          {folder.isCollaborative ? 'Папка готова к обмену' : 'Ваша ссылка готова'}
        </h1>
      </div>

      {/* Glowing subtle URL frame */}
      <div className="mt-6 rounded-[18px] border border-[var(--border-hairline)] p-1.5 shadow-[0_12px_36px_rgba(18,10,28,0.12)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.34)]">
        <div
          onClick={handleCopy}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCopy();
            }
          }}
          title="Нажмите, чтобы скопировать ссылку"
          className="flex cursor-pointer items-center gap-3 rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3.5 transition-colors hover:bg-[var(--surface-muted)]"
        >
          <Link2 className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <code className="block min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] sm:text-sm">
            <span className="text-[var(--text-primary)]">{baseUrl}</span>
            {fragmentPart && (
              <span className="text-[var(--accent-link)]">{fragmentPart}</span>
            )}
          </code>
        </div>
      </div>

      {/* 3-button horizontal row matching screenshot 3 */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={onOpenQr}
          className="inline-flex h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-3 text-xs font-semibold tracking-wide text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] sm:text-[13px]"
        >
          <QrCode className="h-4 w-4 shrink-0" />
          <span>QR</span>
        </button>

        <button
          type="button"
          onClick={onOpenPreview}
          className="inline-flex h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-3 text-xs font-semibold tracking-wide text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] sm:text-[13px]"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span>ОТКРЫТЬ</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent-solid)] px-3 text-xs font-semibold tracking-wide text-[var(--accent-ink)] shadow-[0_8px_24px_rgba(232,168,244,0.24)] transition-all duration-150 hover:bg-[var(--accent-solid-hover)] active:scale-[0.98] sm:text-[13px]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0" />
              <span>ГОТОВО</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" />
              <span>КОПИРОВАТЬ</span>
            </>
          )}
        </button>
      </div>

      {/* Helper description mirroring screenshot 3 */}
      <p className="mt-6 max-w-[48ch] text-sm leading-relaxed text-[var(--text-secondary)]">
        Отправьте ссылку в мессенджере или по электронной почте, чтобы другие могли скачать ваши файлы. Вы можете делиться ссылкой даже во время загрузки.
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Создать новую загрузку</span>
        </button>
      </div>
    </div>
  );
}
