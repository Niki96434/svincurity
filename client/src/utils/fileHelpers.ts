import type { ExpiryHours, WebFolder } from '../types/file';

export const EXPIRY_HOURS_OPTIONS: { value: ExpiryHours; label: string }[] = [
  { value: 6, label: '6 ч' },
  { value: 24, label: '24 ч' },
  { value: 48, label: '48 ч' },
  { value: 90, label: '90 ч' },
  { value: 168, label: '7 дней' },
];

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 Б';
  const units = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
  const k = 1024;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const val = bytes / Math.pow(k, i);
  const formatted =
    val >= 100 || i === 0 ? Math.round(val).toString() : val.toFixed(2).replace('.', ',');
  return `${formatted} ${units[i]}`;
}

export function formatExpiryRemaining(expiresAt: number, now: number = Date.now()): string {
  const diff = expiresAt - now;
  if (diff <= 0) return 'истекла';
  const hours = Math.ceil(diff / (60 * 60 * 1000));
  if (hours < 24) return `${hours} ч`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  if (days >= 7 || remHours === 0) return `${days} дн`;
  return `${days} дн ${remHours} ч`;
}

export function randomToken(length: number, alphabet: string): string {
  const values = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(values);
  } else {
    for (let i = 0; i < length; i++) values[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[values[i] % alphabet.length];
  }
  return out;
}

export function generateFolderId(): string {
  return randomToken(8, '0123456789abcdef');
}

export function generateSecretKey(): string {
  return randomToken(22, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-');
}

export function buildShareUrl(folder: Pick<WebFolder, 'id' | 'secretKey'>): string {
  return `https://fenek.su/${folder.id}#${folder.secretKey}`;
}

export async function computeSha256(file: File): Promise<string> {
  try {
    if (file.size > 80 * 1024 * 1024 || typeof crypto === 'undefined' || !crypto.subtle) {
      return fallbackHash(`${file.name}:${file.size}:${file.lastModified}`);
    }
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return fallbackHash(`${file.name}:${file.size}:${file.lastModified}`);
  }
}

function fallbackHash(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${part(h1)}${part(h2)}${part(h1 ^ 0x5bd1e995)}${part(h2 ^ 0x27d4eb2d)}${part(h1 + h2)}${part(h2 - h1)}${part(h1 ^ h2)}${part(h1 * 31)}`;
}

/** Deterministic offline QR-like matrix for instant crisp SVG rendering */
export function buildQrMatrix(text: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const onOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const onInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        grid[rr][cc] = inBox && (onOuter || onInner);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
    reserved[6][i] = true;
    reserved[i][6] = true;
  }

  let seed = 2166136261;
  for (let i = 0; i < text.length; i++) {
    seed ^= text.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const nextBit = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) % 100) < 48;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        grid[r][c] = nextBit();
      }
    }
  }
  return grid;
}

export function createSampleFolder(): WebFolder {
  const now = Date.now();
  return {
    id: '7c79d7a9',
    secretKey: 'yRQr_S42ruAo-XEsJ6eLYA',
    title: 'Последняя загрузка',
    createdAt: now - 12 * 60 * 1000,
    expiresAt: now + 90 * 60 * 60 * 1000,
    expiryHours: 90,
    isCollaborative: false,
    hasPassword: false,
    downloadsCount: 1,
    files: [
      {
        id: 'sample-1',
        name: 'Брендбук_2026.pdf',
        size: 223_887,
        mimeType: 'application/pdf',
        sha256: 'a94a8fe5ccb19ba61c4c0873d391e987982fbbd38f8b2d6f44a2a0b43b3e9f11',
        addedAt: now - 12 * 60 * 1000,
        status: 'done',
        progress: 100,
        isSample: true,
      },
    ],
  };
}
