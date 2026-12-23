import { ChevronDown, Folder, FolderPlus, Lock, PackagePlus, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExpiryHours } from '../types/file';
import { EXPIRY_HOURS_OPTIONS } from '../utils/fileHelpers';

interface DropPanelProps {
  expiryHours: ExpiryHours;
  onExpiryChange: (hours: ExpiryHours) => void;
  hasPassword: boolean;
  onTogglePasswordPrompt: () => void;
  onPickFiles: () => void;
  onPickDirectory: () => void;
  onCreateCollaborativeFolder: () => void;
  onOpenLastUpload: () => void;
  hasLastUpload: boolean;
  onFilesDropped: (files: FileList | File[]) => void;
}

export function DropPanel({
  expiryHours,
  onExpiryChange,
  hasPassword,
  onTogglePasswordPrompt,
  onPickFiles,
  onPickDirectory,
  onCreateCollaborativeFolder,
  onOpenLastUpload,
  hasLastUpload,
  onFilesDropped,
}: DropPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const dragDepthRef = useRef(0);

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

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(e.dataTransfer.files);
    }
  };

  return (
    <div className="flex w-full flex-col items-center">
      {/* Outer elevated card with inner dashed frame mirroring file.kiwi */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full rounded-[24px] border bg-[var(--surface)] p-3 shadow-[0_22px_60px_rgba(18,10,28,0.14)] backdrop-blur-xl transition-all duration-200 dark:shadow-[0_24px_70px_rgba(0,0,0,0.45)] ${
          isDragging
            ? 'scale-[1.01] border-[var(--accent-link)]'
            : 'border-[var(--border-hairline)]'
        }`}
      >
        <div
          className={`flex flex-col items-center rounded-[18px] border border-dashed px-6 py-11 text-center transition-colors duration-200 sm:px-10 sm:py-12 ${
            isDragging
              ? 'border-[var(--accent-link)] bg-[var(--accent-solid)]/10'
              : 'border-[var(--border-strong)] bg-[var(--surface-muted)]/35'
          }`}
        >
          {/* Quiet folder mode label */}
          <div className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <Folder className="h-3.5 w-3.5 text-[var(--accent-link)]" />
            <span>Веб-папка</span>
            {hasPassword && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--accent-link)]">
                  <Lock className="h-3 w-3" />
                  Пароль
                </span>
              </>
            )}
          </div>

          {/* Signature pastel orchid split button */}
          <div ref={menuRef} className="relative w-full max-w-[330px]">
            <div className="flex h-[54px] w-full overflow-hidden rounded-xl bg-[var(--accent-solid)] text-[var(--accent-ink)] shadow-[0_10px_30px_rgba(232,168,244,0.28)]">
              <button
                type="button"
                onClick={onPickFiles}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2.5 px-5 text-[15px] font-semibold transition-colors hover:bg-[var(--accent-solid-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-ink)]"
              >
                <PackagePlus className="h-[18px] w-[18px] shrink-0" />
                <span>{isDragging ? 'Отпустите файлы' : 'Выберите файл'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Дополнительные параметры загрузки"
                aria-expanded={menuOpen}
                className="flex w-12 shrink-0 cursor-pointer items-center justify-center border-l border-[var(--accent-ink)]/18 transition-colors hover:bg-[var(--accent-solid-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-ink)]"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Dropdown menu */}
            {menuOpen && (
              <div className="absolute top-[62px] right-0 z-30 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2 text-left shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onPickFiles();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <Upload className="h-4 w-4 text-[var(--accent-link)]" />
                  <span>Выбрать файлы</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onPickDirectory();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <FolderPlus className="h-4 w-4 text-[var(--accent-link)]" />
                  <span>Выбрать папку целиком</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onTogglePasswordPrompt();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <Lock className="h-4 w-4 text-[var(--accent-link)]" />
                  <span>{hasPassword ? 'Изменить пароль' : 'Защитить паролем'}</span>
                </button>

                <div className="mt-1.5 border-t border-[var(--border-hairline)] px-2 pt-2.5 pb-1">
                  <p className="mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                    Автоудаление через
                  </p>
                  <div className="grid grid-cols-5 gap-1">
                    {EXPIRY_HOURS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onExpiryChange(opt.value)}
                        className={`cursor-pointer rounded-lg py-1 text-[11px] font-medium transition-colors ${
                          expiryHours === opt.value
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-ink)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]'
                        }`}
                      >
                        {opt.value === 168 ? '7 д' : `${opt.value} ч`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Создайте ссылку для скачивания.
          </p>

          {/* Hairline divider with "или" */}
          <div className="my-6 flex w-full max-w-[330px] items-center gap-4 text-xs text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border-hairline)]" />
            <span>или</span>
            <span className="h-px flex-1 bg-[var(--border-hairline)]" />
          </div>

          {/* Secondary button: collaborative web-folder */}
          <button
            type="button"
            onClick={onCreateCollaborativeFolder}
            className="flex h-[52px] w-full max-w-[330px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]"
          >
            <FolderPlus className="h-[18px] w-[18px] text-[var(--accent-link)]" />
            <span>Новая общая веб-папка</span>
          </button>

          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Позвольте другим загружать и скачивать файлы.
          </p>
        </div>
      </div>

      {/* Quiet link to last upload directly underneath card */}
      {hasLastUpload && (
        <button
          type="button"
          onClick={onOpenLastUpload}
          className="fenek-underline mt-5 cursor-pointer text-sm font-medium text-[var(--accent-link)]"
        >
          Посмотреть вашу последнюю загрузку
        </button>
      )}
    </div>
  );
}
