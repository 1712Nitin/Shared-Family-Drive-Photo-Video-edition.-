import type {
  ConnectedFolder,
  DriveFileRaw,
  IndexProgress,
  MediaItem,
  SharedFolderCandidate,
} from '../types/gallery';
import { normalizeDriveFile, resizeDriveThumbnailUrl } from '../utils/galleryLogic';

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

export class DriveAuthError extends Error {
  constructor(message = 'Your Google sign-in session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

export class DriveRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveRequestError';
    this.status = status;
  }
}

async function driveFetchJson<T>(url: string, accessToken: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });

  if (response.status === 401) {
    throw new DriveAuthError();
  }

  if (!response.ok) {
    let detail = `Google Drive returned status ${response.status}.`;
    try {
      const payload = await response.json();
      if (payload?.error?.message) {
        detail = payload.error.message;
      }
    } catch {
      // Ignore JSON parsing failure
    }
    throw new DriveRequestError(detail, response.status);
  }

  return response.json() as Promise<T>;
}

/**
 * Fetches metadata (id, name) for a specific Google Drive folder.
 */
export async function fetchFolderMetadata(
  accessToken: string,
  folderId: string,
  signal?: AbortSignal,
): Promise<{ id: string; name: string; isFolder: boolean }> {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType',
    supportsAllDrives: 'true',
  });
  const data = await driveFetchJson<{ id: string; name: string; mimeType: string }>(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(folderId)}?${params.toString()}`,
    accessToken,
    signal,
  );
  return {
    id: data.id,
    name: data.name,
    isFolder: data.mimeType === FOLDER_MIME,
  };
}

/**
 * Lists folders shared with the signed-in user (or owned by them) for 1-click setup.
 */
export async function listDriveFolderCandidates(
  accessToken: string,
  mode: 'shared' | 'owned',
  signal?: AbortSignal,
): Promise<SharedFolderCandidate[]> {
  const query =
    mode === 'shared'
      ? `mimeType='${FOLDER_MIME}' and trashed=false and sharedWithMe=true`
      : `mimeType='${FOLDER_MIME}' and trashed=false and 'me' in owners`;

  const params = new URLSearchParams({
    q: query,
    pageSize: '60',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,modifiedTime,shared,owners(displayName,emailAddress))',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const data = await driveFetchJson<{ files?: DriveFileRaw[] }>(
    `${DRIVE_API_BASE}/files?${params.toString()}`,
    accessToken,
    signal,
  );

  return (data.files ?? []).map((f) => ({
    id: f.id,
    name: f.name,
    modifiedTime: f.modifiedTime,
    shared: mode === 'shared' ? true : Boolean(f.id),
    ownerName: f.owners?.[0]?.displayName || f.owners?.[0]?.emailAddress?.split('@')[0] || 'Unknown owner',
  }));
}

interface QueueEntry {
  folderId: string;
  folderName: string;
  relativePath: string[];
  rootFolderId: string;
  rootFolderLabel: string;
  depth: number;
}

const MAX_FOLDERS_PER_SYNC = 250;
const MAX_ITEMS_PER_SYNC = 3000;

/**
 * Walks one or more connected Google Drive folders breadth-first,
 * normalizing all photos and videos into unified MediaItems.
 */
export async function indexConnectedFolders(
  accessToken: string,
  folders: ConnectedFolder[],
  onProgress?: (progress: IndexProgress) => void,
  signal?: AbortSignal,
): Promise<{ items: MediaItem[]; warnings: string[] }> {
  const queue: QueueEntry[] = folders.map((f) => ({
    folderId: f.id,
    folderName: f.label,
    relativePath: [],
    rootFolderId: f.id,
    rootFolderLabel: f.label,
    depth: 0,
  }));

  const visitedFolders = new Set<string>();
  const seenFileIds = new Set<string>();
  const items: MediaItem[] = [];
  const warnings: string[] = [];
  let foldersScanned = 0;

  while (queue.length > 0 && foldersScanned < MAX_FOLDERS_PER_SYNC && items.length < MAX_ITEMS_PER_SYNC) {
    if (signal?.aborted) break;
    const current = queue.shift()!;
    if (visitedFolders.has(current.folderId)) continue;
    visitedFolders.add(current.folderId);

    foldersScanned += 1;
    onProgress?.({
      foldersScanned,
      itemsFound: items.length,
      currentFolderName: current.folderName,
    });

    let pageToken: string | undefined;
    try {
      do {
        const params = new URLSearchParams({
          q: `'${current.folderId.replace(/'/g, "\\'")}' in parents and trashed=false`,
          pageSize: '200',
          fields:
            'nextPageToken,files(id,name,mimeType,createdTime,modifiedTime,size,thumbnailLink,webViewLink,webContentLink,owners(displayName,emailAddress),imageMediaMetadata(width,height,time,cameraMake,cameraModel,exposureTime,aperture,focalLength,isoSpeed),videoMediaMetadata(width,height,durationMillis))',
          supportsAllDrives: 'true',
          includeItemsFromAllDrives: 'true',
        });
        if (pageToken) {
          params.set('pageToken', pageToken);
        }

        const page = await driveFetchJson<{ nextPageToken?: string; files?: DriveFileRaw[] }>(
          `${DRIVE_API_BASE}/files?${params.toString()}`,
          accessToken,
          signal,
        );

        for (const file of page.files ?? []) {
          if (file.mimeType === FOLDER_MIME) {
            if (current.depth < 5 && !visitedFolders.has(file.id)) {
              queue.push({
                folderId: file.id,
                folderName: file.name,
                relativePath: [...current.relativePath, file.name],
                rootFolderId: current.rootFolderId,
                rootFolderLabel: current.rootFolderLabel,
                depth: current.depth + 1,
              });
            }
            continue;
          }

          if (seenFileIds.has(file.id)) continue;
          const normalized = normalizeDriveFile(file, {
            rootFolderId: current.rootFolderId,
            rootFolderLabel: current.rootFolderLabel,
            albumId: current.folderId,
            relativeFolderNames: current.relativePath,
          });
          if (normalized) {
            seenFileIds.add(file.id);
            items.push(normalized);
          }
        }

        pageToken = page.nextPageToken;
      } while (pageToken && items.length < MAX_ITEMS_PER_SYNC && !signal?.aborted);
    } catch (err) {
      if (err instanceof DriveAuthError) throw err;
      if ((err as Error)?.name === 'AbortError') throw err;
      warnings.push(`Could not read "${current.folderName}": ${(err as Error).message}`);
    }
  }

  onProgress?.({
    foldersScanned,
    itemsFound: items.length,
    currentFolderName: '',
  });

  return { items, warnings };
}

// In-memory LRU blob cache with concurrency limiter for authenticated Drive thumbnails
const MAX_CACHE_ENTRIES = 260;
const MAX_CONCURRENT_FETCHES = 6;
const blobCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string | null>>();

let activeFetches = 0;
const pendingQueue: Array<() => void> = [];

function runWithLimit<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const start = () => {
      activeFetches += 1;
      fn()
        .then(resolve, reject)
        .finally(() => {
          activeFetches -= 1;
          const next = pendingQueue.shift();
          if (next) next();
        });
    };
    if (activeFetches < MAX_CONCURRENT_FETCHES) {
      start();
    } else {
      pendingQueue.push(start);
    }
  });
}

function setCachedBlob(key: string, objectUrl: string): void {
  if (blobCache.has(key)) {
    blobCache.delete(key);
  }
  blobCache.set(key, objectUrl);
  if (blobCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = blobCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = blobCache.get(oldestKey);
      blobCache.delete(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
    }
  }
}

export function revokeAllCachedBlobs(): void {
  for (const url of blobCache.values()) {
    URL.revokeObjectURL(url);
  }
  blobCache.clear();
  inFlight.clear();
}

/**
 * Fetches an authenticated Google Drive image thumbnail (or small media fallback)
 * into a cached local Blob URL so private shared family files render cleanly without 403s.
 */
export async function fetchDriveMediaBlobUrl(
  accessToken: string,
  item: Pick<MediaItem, 'id' | 'thumbnailLink' | 'kind' | 'sizeBytes'>,
  size = 640,
): Promise<string | null> {
  const cacheKey = `${item.id}:${size}`;
  const cached = blobCache.get(cacheKey);
  if (cached) {
    // Refresh LRU order
    blobCache.delete(cacheKey);
    blobCache.set(cacheKey, cached);
    return cached;
  }

  const existing = inFlight.get(cacheKey);
  if (existing) return existing;

  const task = runWithLimit(async () => {
    try {
      const sizedThumb = resizeDriveThumbnailUrl(item.thumbnailLink, size);
      if (sizedThumb) {
        const res = await fetch(sizedThumb, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.status === 401) throw new DriveAuthError();
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          setCachedBlob(cacheKey, url);
          return url;
        }
      }

      // Fallback for photos without thumbnailLink (only if <= 18MB to protect memory)
      if (item.kind === 'photo' && (!item.sizeBytes || item.sizeBytes <= 18 * 1024 * 1024)) {
        const mediaRes = await fetch(
          `${DRIVE_API_BASE}/files/${encodeURIComponent(item.id)}?alt=media&supportsAllDrives=true`,
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );
        if (mediaRes.status === 401) throw new DriveAuthError();
        if (mediaRes.ok) {
          const blob = await mediaRes.blob();
          const url = URL.createObjectURL(blob);
          setCachedBlob(cacheKey, url);
          return url;
        }
      }
      return null;
    } catch (err) {
      if (err instanceof DriveAuthError) throw err;
      return null;
    } finally {
      inFlight.delete(cacheKey);
    }
  });

  inFlight.set(cacheKey, task);
  return task;
}
