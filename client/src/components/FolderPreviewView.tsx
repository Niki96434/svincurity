import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  File as FileIcon,
  Lock,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { WebFolder } from '../types/file';
import {
  buildShareUrl,
  formatBytes,
  formatExpiryRemaining,
} from '../utils/fileHelpers';

interface FolderPreviewViewProps {
  folder: WebFolder;
  onBack: () => void;
  onCopy: (text: string, label?: string) => void;
  onDownloadFile: (fileId: string) => void;
  onAddFiles: () => void;
}

export function FolderPreviewView({
  folder,
  onBack,
  onCopy,
  onDownloadFile,
  onAddFiles,
}: FolderPreviewViewProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const fullUrl = buildShareUrl(folder);
  const totalBytes = folder.files.reduce((sum, f) => sum + f.size, 0);

  const handleCopy = () => {
    onCopy(fullUrl, 'Ссылка скопирована');
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="mx-auto w-full max-w-[780px]">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Назад к ссылке</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--border-strong)]"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--accent-link)]" />
              <span>Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 opacity-75" />
              <span>Скопировать ссылку</span>
            </>
          )}
        </button>
      </div>

      <div className="rounded-[24px] border border-[var(--border-hairline)] bg-[var(--surface)] p-6 shadow-[0_22px_60px_rgba(18,10,28,0.14)] backdrop-blur-xl sm:p-8 dark:shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-link)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Просмотр получателя · зашифровано</span>
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              {folder.isCollaborative ? 'Общая веб-папка' : 'Файлы для скачивания'}
            </h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span>{folder.files.length} файл(ов)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{formatBytes(totalBytes)}</span>
              <span aria-hidden="true">·</span>
              <span>Доступна ещё {formatExpiryRemaining(folder.expiresAt)}</span>
              {folder.hasPassword && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent-link)]">
                    <Lock className="h-3 w-3" />
                    Под паролем
                  </span>
                </>
              )}
            </p>
          </div>

          {folder.isCollaborative && (
            <button
              type="button"
              onClick={onAddFiles}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent-solid)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-solid-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>Загрузить сюда</span>
            </button>
          )}
        </div>

        {folder.files.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              В этой общей папке пока нет файлов
            </p>
            <button
              type="button"
              onClick={onAddFiles}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)]"
            >
              <Plus className="h-4 w-4" />
              <span>Добавить первый файл</span>
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
            {folder.files.map((item) => {
              const isImage = Boolean(
                item.localObjectUrl && item.mimeType.startsWith('image/')
              );
              return (
                <li key={item.id} className="py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--accent-link)]">
                        <FileIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          {formatBytes(item.size)}
                          {item.isSample && ' · пример'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDownloadFile(item.id)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent-solid)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-solid-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{item.localObjectUrl ? 'Скачать' : 'Скачать (демо)'}</span>
                    </button>
                  </div>

                  {isImage && item.localObjectUrl && (
                    <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-muted)]">
                      <img
                        src={item.localObjectUrl}
                        alt={item.name}
                        className="max-h-64 w-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
