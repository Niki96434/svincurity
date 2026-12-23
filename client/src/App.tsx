import { Check, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { listServerUploads, uploadFileToServer } from './api/uploads';
import { CosmicBackdrop } from './components/CosmicBackdrop';
import { DropPanel } from './components/DropPanel';
import { FolderDetailsModal } from './components/FolderDetailsModal';
import { FolderPreviewView } from './components/FolderPreviewView';
import { HistoryDrawer } from './components/HistoryDrawer';
import { MinimalHeader } from './components/MinimalHeader';
import { QrModal } from './components/QrModal';
import { ShareReadyPanel } from './components/ShareReadyPanel';
import { UploadProgressPanel } from './components/UploadProgressPanel';
import type {
  AppView,
  ExpiryHours,
  FolderFileItem,
  WebFolder,
} from './types/file';
import {
  buildShareUrl,
  computeSha256,
  createSampleFolder,
  generateFolderId,
  generateSecretKey,
} from './utils/fileHelpers';

const STORAGE_KEY_FOLDERS = 'fenek-folders-v2';

function loadInitialFolders(): WebFolder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FOLDERS);
    if (!raw) return [createSampleFolder()];
    const parsed = JSON.parse(raw) as WebFolder[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [createSampleFolder()];
    return parsed.map((folder) => ({
      ...folder,
      files: folder.files.map((f) => ({
        ...f,
        status: f.status === 'error' ? ('error' as const) : ('done' as const),
        progress: f.status === 'error' ? 0 : 100,
        localObjectUrl: undefined,
      })),
    }));
  } catch {
    return [createSampleFolder()];
  }
}

function createEmptyFolder(
  expiryHours: ExpiryHours,
  isCollaborative: boolean,
  password: string
): WebFolder {
  const now = Date.now();
  return {
    id: generateFolderId(),
    secretKey: generateSecretKey(),
    title: isCollaborative ? 'Общая веб-папка' : 'Веб-папка',
    createdAt: now,
    expiresAt: now + expiryHours * 60 * 60 * 1000,
    expiryHours,
    isCollaborative,
    hasPassword: password.trim().length > 0,
    passwordHint: password.trim() || undefined,
    downloadsCount: 0,
    files: [],
  };
}

export default function App() {
  const [folders, setFolders] = useState<WebFolder[]>(loadInitialFolders);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [view, setView] = useState<AppView>('idle');
  const [expiryHours, setExpiryHours] = useState<ExpiryHours>(90);
  const [draftPassword, setDraftPassword] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [qrOpen, setQrOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [windowDragging, setWindowDragging] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dirInputRef = useRef<HTMLInputElement | null>(null);
  const appendTargetRef = useRef<string | null>(null);
  const windowDragDepthRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const activeFolder = folders.find((f) => f.id === activeFolderId) ?? null;
  const lastFolder = folders[0] ?? null;

  // Persist folder metadata without blob URLs
  useEffect(() => {
    try {
      const serializable = folders.map((folder) => ({
        ...folder,
        files: folder.files.map(({ localObjectUrl: _drop, ...rest }) => rest),
      }));
      localStorage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(serializable));
    } catch {
      // ignore quota errors
    }
  }, [folders]);

  // Revoke transient blob URLs on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Sync existing files from the backend (/api/uploads) into a server folder
  const syncServerUploads = useCallback(async () => {
    try {
      const filenames = await listServerUploads();
      if (filenames.length === 0) return;

      const now = Date.now();
      const serverItems: FolderFileItem[] = filenames.map((name, idx) => ({
        id: `server-${idx}-${name}`,
        name,
        serverFilename: name,
        size: 0,
        mimeType: 'application/octet-stream',
        sha256: '',
        addedAt: now,
        status: 'done',
        progress: 100,
      }));

      setFolders((prev) => {
        const existing = prev.find((f) => f.id === 'server-uploads');
        if (existing) {
          return prev.map((f) =>
            f.id === 'server-uploads' ? { ...f, files: serverItems } : f
          );
        }
        const serverFolder: WebFolder = {
          id: 'server-uploads',
          secretKey: 'server',
          title: 'Файлы на сервере',
          createdAt: now,
          expiresAt: now + 90 * 60 * 60 * 1000,
          expiryHours: 90,
          isCollaborative: true,
          hasPassword: false,
          downloadsCount: 0,
          files: serverItems,
        };
        return [serverFolder, ...prev.filter((f) => f.id !== '7c79d7a9')];
      });
    } catch {
      // Backend might not be running yet; keep local state intact
    }
  }, []);

  useEffect(() => {
    void syncServerUploads();
  }, [syncServerUploads]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  const handleCopy = useCallback(
    async (text: string, label = 'Скопировано') => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.focus();
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        showToast(label);
      } catch {
        showToast('Не удалось скопировать ссылку');
      }
    },
    [showToast]
  );

  const uploadAndStoreFiles = useCallback(
    async (incoming: FileList | File[], targetFolderId: string | null) => {
      const fileList = Array.from(incoming);
      if (fileList.length === 0) return;

      let folderId = targetFolderId;
      if (!folderId) {
        const fresh = createEmptyFolder(expiryHours, false, draftPassword);
        folderId = fresh.id;
        setFolders((prev) => [fresh, ...prev]);
        setActiveFolderId(fresh.id);
        setDraftPassword('');
      }

      const queuedItems: FolderFileItem[] = fileList.map((file, idx) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        sha256: '',
        addedAt: Date.now(),
        status: idx === 0 ? 'uploading' : 'waiting',
        progress: idx === 0 ? 5 : 0,
        speedMbps: undefined,
      }));

      setFolders((prev) =>
        prev.map((folder) =>
          folder.id === folderId
            ? { ...folder, files: [...folder.files, ...queuedItems] }
            : folder
        )
      );

      setIsUploading(true);
      setView('uploading');

      let successCount = 0;

      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        const qItem = queuedItems[i];

        try {
          const uploaded = await uploadFileToServer(file, (pct, speedMbps) => {
            setFolders((prev) =>
              prev.map((folder) =>
                folder.id !== folderId
                  ? folder
                  : {
                      ...folder,
                      files: folder.files.map((f) =>
                        f.id === qItem.id
                          ? {
                              ...f,
                              status: 'uploading',
                              progress: pct,
                              speedMbps,
                            }
                          : f
                      ),
                    }
              )
            );
          });

          setFolders((prev) =>
            prev.map((folder) =>
              folder.id !== folderId
                ? folder
                : {
                    ...folder,
                    files: folder.files.map((f) =>
                      f.id === qItem.id ? { ...f, status: 'hashing', progress: 97 } : f
                    ),
                  }
            )
          );

          const sha256 = await computeSha256(file);
          const objectUrl = URL.createObjectURL(file);
          objectUrlsRef.current.push(objectUrl);

          setFolders((prev) =>
            prev.map((folder) =>
              folder.id !== folderId
                ? folder
                : {
                    ...folder,
                    files: folder.files.map((f) =>
                      f.id === qItem.id
                        ? {
                            ...f,
                            sha256,
                            serverFilename: uploaded.filename,
                            status: 'done',
                            progress: 100,
                            localObjectUrl: objectUrl,
                          }
                        : f
                    ),
                  }
            )
          );
          successCount++;
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : 'Ошибка загрузки на сервер';
          setFolders((prev) =>
            prev.map((folder) =>
              folder.id !== folderId
                ? folder
                : {
                    ...folder,
                    files: folder.files.map((f) =>
                      f.id === qItem.id
                        ? {
                            ...f,
                            status: 'error',
                            progress: 0,
                            errorMessage,
                          }
                        : f
                    ),
                  }
            )
          );
        }
      }

      setIsUploading(false);
      setView('ready');
      void syncServerUploads();

      if (successCount === fileList.length) {
        showToast(
          fileList.length === 1
            ? `Загружено на сервер: ${fileList[0].name}`
            : `Загружено на сервер: ${fileList.length}`
        );
      } else if (successCount > 0) {
        showToast(`Загружено ${successCount} из ${fileList.length} (есть ошибки)`);
      } else {
        showToast('Не удалось загрузить файлы на сервер');
      }
    },
    [expiryHours, draftPassword, showToast, syncServerUploads]
  );

  // Full-window drag & drop listener
  useEffect(() => {
    const onEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      windowDragDepthRef.current += 1;
      setWindowDragging(true);
    };
    const onOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
    };
    const onLeave = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      windowDragDepthRef.current = Math.max(0, windowDragDepthRef.current - 1);
      if (windowDragDepthRef.current === 0) setWindowDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      windowDragDepthRef.current = 0;
      setWindowDragging(false);
      const target = view === 'ready' || view === 'preview' ? activeFolderId : null;
      void uploadAndStoreFiles(e.dataTransfer.files, target);
    };

    window.addEventListener('dragenter', onEnter);
    window.addEventListener('dragover', onOver);
    window.addEventListener('dragleave', onLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onEnter);
      window.removeEventListener('dragover', onOver);
      window.removeEventListener('dragleave', onLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [activeFolderId, view, uploadAndStoreFiles]);

  const openFilePicker = (targetFolderId: string | null) => {
    appendTargetRef.current = targetFolderId;
    fileInputRef.current?.click();
  };

  const openDirPicker = (targetFolderId: string | null) => {
    appendTargetRef.current = targetFolderId;
    dirInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void uploadAndStoreFiles(e.target.files, appendTargetRef.current);
      e.target.value = '';
    }
  };

  const handleCreateCollaborativeFolder = () => {
    const folder = createEmptyFolder(expiryHours, true, draftPassword);
    setFolders((prev) => [folder, ...prev]);
    setActiveFolderId(folder.id);
    setDraftPassword('');
    setView('ready');
    showToast('Создана общая веб-папка');
  };

  const handleOpenLastUpload = () => {
    if (!lastFolder) return;
    setActiveFolderId(lastFolder.id);
    setView('ready');
  };

  const handleDownloadFile = (fileId: string) => {
    if (!activeFolder) return;
    const item = activeFolder.files.find((f) => f.id === fileId);
    if (!item) return;

    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === activeFolder.id
          ? { ...folder, downloadsCount: folder.downloadsCount + 1 }
          : folder
      )
    );

    if (item.localObjectUrl) {
      const a = document.createElement('a');
      a.href = item.localObjectUrl;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Скачивание «${item.name}»`);
    } else {
      showToast(`Демо-файл «${item.name}» отмечен как скачанный`);
    }
  };

  const handleRemoveFile = (fileId: string) => {
    if (!activeFolder) return;
    setFolders((prev) =>
      prev.map((folder) => {
        if (folder.id !== activeFolder.id) return folder;
        const target = folder.files.find((f) => f.id === fileId);
        if (target?.localObjectUrl) URL.revokeObjectURL(target.localObjectUrl);
        return { ...folder, files: folder.files.filter((f) => f.id !== fileId) };
      })
    );
    showToast('Файл удалён из папки');
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolders((prev) => {
      const target = prev.find((f) => f.id === folderId);
      target?.files.forEach((f) => {
        if (f.localObjectUrl) URL.revokeObjectURL(f.localObjectUrl);
      });
      return prev.filter((f) => f.id !== folderId);
    });
    if (activeFolderId === folderId) {
      setActiveFolderId(null);
      setDetailsOpen(false);
      setQrOpen(false);
      setView('idle');
    }
    showToast('Веб-папка удалена');
  };

  const handleUpdateFolderExpiry = (hours: ExpiryHours) => {
    if (!activeFolder) return;
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === activeFolder.id
          ? {
              ...folder,
              expiryHours: hours,
              expiresAt: Date.now() + hours * 60 * 60 * 1000,
            }
          : folder
      )
    );
    showToast(`Срок хранения обновлён: ${hours === 168 ? '7 дней' : `${hours} ч`}`);
  };

  const handleUpdateFolderPassword = (password: string) => {
    if (!activeFolder) return;
    const trimmed = password.trim();
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === activeFolder.id
          ? {
              ...folder,
              hasPassword: trimmed.length > 0,
              passwordHint: trimmed || undefined,
            }
          : folder
      )
    );
    showToast(trimmed ? 'Пароль установлен' : 'Пароль убран');
  };

  const activeShareUrl = activeFolder ? buildShareUrl(activeFolder) : '';

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--canvas)] text-[var(--text-primary)] transition-colors duration-300">
      <CosmicBackdrop />

      {/* Hidden inputs for files and directories */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Выбрать файлы"
      />
      <input
        ref={dirInputRef}
        type="file"
        multiple
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Выбрать папку"
        {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
      />

      <MinimalHeader
        onGoHome={() => setView('idle')}
        onOpenLastUpload={handleOpenLastUpload}
        hasLastUpload={Boolean(lastFolder)}
        historyCount={folders.length}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      {/* Main centered minimalist web-app stage */}
      <main className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto w-full max-w-[1140px] px-6 py-8 sm:py-12">
          {/* STATE 1 & STATE 2: Anchored left pitch + right Drop / Uploading card */}
          {(view === 'idle' || view === 'uploading') && (
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Column: Minimalist two-tone pitch */}
              <div className="lg:col-span-6">
                <h1
                  className="font-serif text-[clamp(2.25rem,4.3vw,3.65rem)] font-semibold leading-[1.09] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  <span className="block text-[var(--text-secondary)]">
                    Легко передавайте большие файлы
                  </span>
                  <span className="fenek-gradient-text mt-1 block">
                    Бесплатно и без ограничений
                  </span>
                </h1>

                <p className="mt-6 max-w-[44ch] text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  Быстро отправляйте, собирайте файлы и делитесь ими в реальном времени.
                </p>
              </div>

              {/* Right Column: Idle DropPanel OR Active UploadProgressPanel */}
              <div className="lg:col-span-6">
                {view === 'uploading' && activeFolder ? (
                  <UploadProgressPanel
                    folder={activeFolder}
                    isUploading={isUploading}
                    onAddFiles={() => openFilePicker(activeFolder.id)}
                    onAddDirectory={() => openDirPicker(activeFolder.id)}
                    onOpenDetails={() => setDetailsOpen(true)}
                    onDownloadFile={handleDownloadFile}
                    onRemoveFile={handleRemoveFile}
                    onTogglePassword={() => setDetailsOpen(true)}
                  />
                ) : (
                  <DropPanel
                    expiryHours={expiryHours}
                    onExpiryChange={setExpiryHours}
                    hasPassword={draftPassword.trim().length > 0}
                    onTogglePasswordPrompt={() => setPasswordModalOpen(true)}
                    onPickFiles={() => openFilePicker(null)}
                    onPickDirectory={() => openDirPicker(null)}
                    onCreateCollaborativeFolder={handleCreateCollaborativeFolder}
                    onOpenLastUpload={handleOpenLastUpload}
                    hasLastUpload={Boolean(lastFolder)}
                    onFilesDropped={(files) => void uploadAndStoreFiles(files, null)}
                  />
                )}
              </div>
            </div>
          )}

          {/* STATE 3: Ready screen mirroring screenshot 3 (Progress card left + Share URL right) */}
          {view === 'ready' && activeFolder && (
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <UploadProgressPanel
                  folder={activeFolder}
                  isUploading={isUploading}
                  onAddFiles={() => openFilePicker(activeFolder.id)}
                  onAddDirectory={() => openDirPicker(activeFolder.id)}
                  onOpenDetails={() => setDetailsOpen(true)}
                  onDownloadFile={handleDownloadFile}
                  onRemoveFile={handleRemoveFile}
                  onTogglePassword={() => setDetailsOpen(true)}
                />
              </div>

              <div className="lg:col-span-6">
                <ShareReadyPanel
                  folder={activeFolder}
                  onCopy={handleCopy}
                  onOpenQr={() => setQrOpen(true)}
                  onOpenPreview={() => setView('preview')}
                  onStartNew={() => setView('idle')}
                />
              </div>
            </div>
          )}

          {/* STATE 4: Recipient / Open Folder Preview */}
          {view === 'preview' && activeFolder && (
            <FolderPreviewView
              folder={activeFolder}
              onBack={() => setView('ready')}
              onCopy={handleCopy}
              onDownloadFile={handleDownloadFile}
              onAddFiles={() => openFilePicker(activeFolder.id)}
            />
          )}
        </div>
      </main>

      {/* Subtle minimal footer */}
      <footer className="relative z-10 w-full px-6 py-5">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <span>Подключён к серверу /api/uploads</span>
          <span>Шифрование в браузере · Без регистрации</span>
        </div>
      </footer>

      {/* Global window drag & drop overlay */}
      {windowDragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[var(--canvas)]/80 p-8 backdrop-blur-md"
        >
          <div className="flex flex-col items-center rounded-[28px] border-2 border-dashed border-[var(--accent-link)] bg-[var(--surface-elevated)] px-12 py-14 text-center shadow-[0_28px_80px_rgba(0,0,0,0.45)]">
            <Upload className="h-10 w-10 text-[var(--accent-link)]" />
            <p className="mt-4 font-serif text-2xl font-semibold text-[var(--text-primary)]">
              Отпустите файлы для загрузки
            </p>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {view === 'ready' || view === 'preview'
                ? 'Файлы добавятся в текущую веб-папку'
                : 'Создастся новая зашифрованная ссылка'}
            </p>
          </div>
        </div>
      )}

      {/* Pre-upload Password Modal */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setPasswordModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.48)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
              Пароль для следующей загрузки
            </h3>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Получателю потребуется ввести этот пароль перед скачиванием.
            </p>
            <input
              type="password"
              value={draftPassword}
              onChange={(e) => setDraftPassword(e.target.value)}
              placeholder="Введите пароль"
              autoFocus
              className="mt-4 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftPassword('');
                  setPasswordModalOpen(false);
                }}
                className="cursor-pointer rounded-xl border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Сбросить
              </button>
              <button
                type="button"
                onClick={() => {
                  setPasswordModalOpen(false);
                  if (draftPassword.trim()) showToast('Пароль будет применён к загрузке');
                }}
                className="cursor-pointer rounded-xl bg-[var(--accent-solid)] px-5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-solid-hover)]"
              >
                Применить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      <QrModal
        isOpen={qrOpen}
        url={activeShareUrl}
        onClose={() => setQrOpen(false)}
        onCopy={handleCopy}
      />

      {/* Folder Details & Settings Modal */}
      {activeFolder && (
        <FolderDetailsModal
          isOpen={detailsOpen}
          folder={activeFolder}
          onClose={() => setDetailsOpen(false)}
          onExpiryChange={handleUpdateFolderExpiry}
          onSetPassword={handleUpdateFolderPassword}
          onCopy={handleCopy}
          onDeleteFolder={() => handleDeleteFolder(activeFolder.id)}
        />
      )}

      {/* Saved Web-Folders History Drawer */}
      <HistoryDrawer
        isOpen={historyOpen}
        folders={folders}
        onClose={() => setHistoryOpen(false)}
        onSelectFolder={(folder) => {
          setActiveFolderId(folder.id);
          setView('ready');
        }}
        onDeleteFolder={handleDeleteFolder}
        onCopy={handleCopy}
      />

      {/* Toast */}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed right-6 bottom-6 z-50 transition-all duration-200 ${
          toastMessage ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        {toastMessage && (
          <div className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] shadow-[0_14px_40px_rgba(0,0,0,0.34)] backdrop-blur-xl">
            <Check className="h-4 w-4 shrink-0 text-[var(--accent-link)]" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
