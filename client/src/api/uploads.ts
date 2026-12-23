export interface UploadResponse {
  filename: string;
}

export interface ListUploadsResponse {
  files: string[];
}

export interface GetUploadResponse {
  file?: string;
}

/**
 * Fetches the list of filenames currently stored in server/uploads.
 */
export async function listServerUploads(): Promise<string[]> {
  const res = await fetch('/api/uploads');
  if (!res.ok) {
    throw new Error(`Ошибка сервера (${res.status}) при получении списка файлов`);
  }
  const data = (await res.json()) as ListUploadsResponse;
  return Array.isArray(data.files) ? data.files : [];
}

/**
 * Fetches metadata for a single uploaded file by its index on the server.
 */
export async function getServerUploadById(id: number): Promise<string | null> {
  const res = await fetch(`/api/uploads/${id}`);
  if (!res.ok) {
    throw new Error(`Ошибка сервера (${res.status}) при получении файла #${id}`);
  }
  const data = (await res.json()) as GetUploadResponse;
  return data.file ?? null;
}

/**
 * Uploads a File as raw binary body to POST /api/uploads with x-filename header.
 * Uses XMLHttpRequest to report real upload progress and transfer speed.
 */
export function uploadFileToServer(
  file: File,
  onProgress?: (progress: number, speedMbps?: number) => void
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const startedAt = performance.now();

    xhr.open('POST', '/api/uploads');

    // HTTP headers only allow ISO-8859-1 characters; encode non-Latin1 names safely.
    const isLatin1 = /^[\x00-\xFF]*$/.test(file.name);
    const headerFilename = isLatin1 ? file.name : encodeURIComponent(file.name);
    xhr.setRequestHeader('x-filename', headerFilename);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return;
      const pct = Math.min(95, Math.max(5, Math.round((event.loaded / event.total) * 95)));
      const elapsedSec = Math.max(0.05, (performance.now() - startedAt) / 1000);
      const speedMbps = (event.loaded * 8) / (elapsedSec * 1_000_000);
      onProgress(pct, speedMbps);
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as UploadResponse;
          resolve(parsed);
        } catch {
          resolve({ filename: headerFilename });
        }
      } else {
        let message = `Ошибка загрузки (${xhr.status})`;
        try {
          const errBody = JSON.parse(xhr.responseText) as { error?: string };
          if (errBody.error) message = errBody.error;
        } catch {
          // ignore non-JSON error body
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Нет связи с сервером загрузки (/api/uploads)'));
    };

    xhr.send(file);
  });
}
