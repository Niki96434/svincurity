export type ThemeMode = 'light' | 'dark' | 'system';

export type ExpiryHours = 6 | 24 | 48 | 90 | 168;

export type AppView = 'idle' | 'uploading' | 'ready' | 'preview';

export interface FolderFileItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  sha256: string;
  addedAt: number;
  status: 'waiting' | 'uploading' | 'hashing' | 'done' | 'error';
  progress: number;
  speedMbps?: number;
  errorMessage?: string;
  serverFilename?: string;
  /** Transient URL created for files picked in the current browser session */
  localObjectUrl?: string;
  isSample?: boolean;
}

export interface WebFolder {
  id: string;
  secretKey: string;
  title: string;
  createdAt: number;
  expiresAt: number;
  expiryHours: ExpiryHours;
  isCollaborative: boolean;
  hasPassword: boolean;
  passwordHint?: string;
  downloadsCount: number;
  files: FolderFileItem[];
}
