export type MediaKind = 'photo' | 'video';

export type ViewMode = 'gallery' | 'albums' | 'members';

export type SortOrder = 'newest' | 'oldest' | 'name';

export interface ConnectedFolder {
  id: string;
  label: string;
  addedAt: string;
}

export interface DriveOwnerRaw {
  displayName?: string;
  emailAddress?: string;
}

export interface DriveImageMetadataRaw {
  width?: number;
  height?: number;
  time?: string;
  cameraMake?: string;
  cameraModel?: string;
  exposureTime?: number;
  aperture?: number;
  focalLength?: number;
  isoSpeed?: number;
}

export interface DriveVideoMetadataRaw {
  width?: number;
  height?: number;
  durationMillis?: string;
}

export interface DriveFileRaw {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  modifiedTime?: string;
  size?: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  owners?: DriveOwnerRaw[];
  imageMediaMetadata?: DriveImageMetadataRaw;
  videoMediaMetadata?: DriveVideoMetadataRaw;
  parents?: string[];
}

export interface MediaItem {
  id: string;
  name: string;
  mimeType: string;
  kind: MediaKind;
  createdAt: string;
  capturedAt: string;
  memberName: string;
  ownerEmail?: string;
  albumId: string;
  albumName: string;
  rootFolderId: string;
  rootFolderLabel: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  durationMillis?: number;
  cameraLabel?: string;
  exifSummary?: string;
}

export interface AlbumSummary {
  id: string;
  name: string;
  count: number;
  photoCount: number;
  videoCount: number;
  latestDate: string;
  earliestDate: string;
  contributors: string[];
  coverItem: MediaItem;
  rootFolderLabel: string;
}

export interface MemberSummary {
  name: string;
  count: number;
  photoCount: number;
  videoCount: number;
  latestDate: string;
  albums: string[];
  coverItem: MediaItem;
}

export interface GalleryFilters {
  member: string;
  albumId: string;
  mediaType: 'all' | 'photo' | 'video';
  year: string;
  query: string;
  sortBy: SortOrder;
}

export interface SharedFolderCandidate {
  id: string;
  name: string;
  ownerName: string;
  modifiedTime?: string;
  shared: boolean;
}

export interface IndexProgress {
  foldersScanned: number;
  itemsFound: number;
  currentFolderName: string;
}

export const DEFAULT_FILTERS: GalleryFilters = {
  member: 'all',
  albumId: 'all',
  mediaType: 'all',
  year: 'all',
  query: '',
  sortBy: 'newest',
};
