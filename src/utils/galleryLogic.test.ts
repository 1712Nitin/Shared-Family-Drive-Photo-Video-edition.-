import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAlbumSummaries,
  buildMemberSummaries,
  buildShareableFolderUrl,
  dedupeConnectedFolders,
  extractAvailableYears,
  filterAndSortMedia,
  formatFileSize,
  formatVideoDuration,
  getMemberInitials,
  normalizeDriveFile,
  parseDriveFolderId,
  parseExifTimestamp,
  parseFolderIdsFromSearch,
  resizeDriveThumbnailUrl,
  resolveHierarchyContext,
} from './galleryLogic';
import { DEFAULT_FILTERS, type DriveFileRaw, type MediaItem } from '../types/gallery';

test('parseDriveFolderId extracts IDs from common URL formats and bare IDs', () => {
  assert.equal(
    parseDriveFolderId('https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrSt?usp=sharing'),
    '1AbCdEfGhIjKlMnOpQrSt',
  );
  assert.equal(
    parseDriveFolderId('https://drive.google.com/drive/u/0/folders/1ZyXwVuTsRqPoNmLkJiHg'),
    '1ZyXwVuTsRqPoNmLkJiHg',
  );
  assert.equal(
    parseDriveFolderId('https://drive.google.com/open?id=1OpenLinkFolderId12345'),
    '1OpenLinkFolderId12345',
  );
  assert.equal(parseDriveFolderId('1RawFolderIdExample9876'), '1RawFolderIdExample9876');
  assert.equal(parseDriveFolderId('https://example.com/folders/1AbCdEfGhIjKlMnOp'), null);
  assert.equal(parseDriveFolderId('short'), null);
  assert.equal(parseDriveFolderId('   '), null);
});

test('parseFolderIdsFromSearch and buildShareableFolderUrl round-trip deduplicated IDs', () => {
  const url = buildShareableFolderUrl('https://kinsfolk.app', '/', [
    '1FolderAlpha12345',
    '1FolderBeta67890',
    '1FolderAlpha12345',
  ]);
  assert.equal(url, 'https://kinsfolk.app/?folder=1FolderAlpha12345%2C1FolderBeta67890');
  const parsed = parseFolderIdsFromSearch('?folder=1FolderAlpha12345,1FolderBeta67890&folders=1FolderBeta67890');
  assert.deepEqual(parsed, ['1FolderAlpha12345', '1FolderBeta67890']);
});

test('resizeDriveThumbnailUrl replaces size suffix safely', () => {
  assert.equal(
    resizeDriveThumbnailUrl('https://lh3.googleusercontent.com/abc=s220', 640),
    'https://lh3.googleusercontent.com/abc=s640',
  );
  assert.equal(
    resizeDriveThumbnailUrl('https://lh3.googleusercontent.com/abc=w400-h300', 1600),
    'https://lh3.googleusercontent.com/abc=s1600',
  );
  assert.equal(resizeDriveThumbnailUrl(undefined, 640), null);
});

test('resolveHierarchyContext supports flat, album-only, and member/album trees', () => {
  assert.deepEqual(resolveHierarchyContext([], 'Asha Sharma', 'Family Archive'), {
    memberName: 'Asha Sharma',
    albumName: 'Family Archive',
  });
  assert.deepEqual(resolveHierarchyContext(['Goa 2026'], 'Asha Sharma', 'Family Archive'), {
    memberName: 'Asha Sharma',
    albumName: 'Goa 2026',
  });
  assert.deepEqual(resolveHierarchyContext(['Dad', 'Diwali 2026'], 'Asha Sharma', 'Family Archive'), {
    memberName: 'Dad',
    albumName: 'Diwali 2026',
  });
  assert.deepEqual(
    resolveHierarchyContext(['Sister', 'Wedding', 'Sangeet'], 'Asha Sharma', 'Family Archive'),
    {
      memberName: 'Sister',
      albumName: 'Wedding / Sangeet',
    },
  );
});

test('normalizeDriveFile extracts EXIF date, camera details, and ignores non-media', () => {
  const doc: DriveFileRaw = { id: 'doc1', name: 'notes.pdf', mimeType: 'application/pdf' };
  assert.equal(
    normalizeDriveFile(doc, {
      rootFolderId: 'root1',
      rootFolderLabel: 'Family',
      albumId: 'album1',
      relativeFolderNames: [],
    }),
    null,
  );

  const photo: DriveFileRaw = {
    id: 'img1',
    name: 'IMG_1024.jpg',
    mimeType: 'image/jpeg',
    createdTime: '2026-11-15T10:00:00.000Z',
    size: '4194304',
    owners: [{ displayName: 'Rohan Patel', emailAddress: 'rohan@example.com' }],
    imageMediaMetadata: {
      width: 4000,
      height: 3000,
      time: '2026:11:14 19:45:10',
      cameraMake: 'Google',
      cameraModel: 'Pixel 9',
      focalLength: 24,
      aperture: 1.7,
      exposureTime: 0.005,
      isoSpeed: 200,
    },
  };

  const normalized = normalizeDriveFile(photo, {
    rootFolderId: 'root1',
    rootFolderLabel: 'Family Archive',
    albumId: 'alb-diwali',
    relativeFolderNames: ['Mom', 'Diwali 2026'],
  });
  assert.ok(normalized);
  assert.equal(normalized.kind, 'photo');
  assert.equal(normalized.memberName, 'Mom');
  assert.equal(normalized.albumName, 'Diwali 2026');
  assert.equal(normalized.cameraLabel, 'Google Pixel 9');
  assert.equal(normalized.exifSummary, '24mm · f/1.7 · 1/200s · ISO 200');
  assert.equal(parseExifTimestamp('2026:11:14 19:45:10')?.slice(0, 10), '2026-11-14');
});

test('filterAndSortMedia, album summaries, member summaries, and years work cleanly', () => {
  const sample: MediaItem[] = [
    {
      id: '1',
      name: 'diwali_lights.jpg',
      mimeType: 'image/jpeg',
      kind: 'photo',
      createdAt: '2026-11-14T18:00:00.000Z',
      capturedAt: '2026-11-14T18:00:00.000Z',
      memberName: 'Mom',
      albumId: 'alb1',
      albumName: 'Diwali 2026',
      rootFolderId: 'r1',
      rootFolderLabel: 'Family',
      thumbnailLink: 'https://example.com/t1=s220',
    },
    {
      id: '2',
      name: 'beach_sunset.mp4',
      mimeType: 'video/mp4',
      kind: 'video',
      createdAt: '2025-05-02T17:00:00.000Z',
      capturedAt: '2025-05-02T17:00:00.000Z',
      memberName: 'Dad',
      albumId: 'alb2',
      albumName: 'Goa Trip',
      rootFolderId: 'r1',
      rootFolderLabel: 'Family',
    },
    {
      id: '3',
      name: 'family_dinner.jpg',
      mimeType: 'image/jpeg',
      kind: 'photo',
      createdAt: '2026-11-14T21:00:00.000Z',
      capturedAt: '2026-11-14T21:00:00.000Z',
      memberName: 'Mom',
      albumId: 'alb1',
      albumName: 'Diwali 2026',
      rootFolderId: 'r1',
      rootFolderLabel: 'Family',
    },
  ];

  assert.deepEqual(
    filterAndSortMedia(sample, { ...DEFAULT_FILTERS, member: 'Mom' }).map((i) => i.id),
    ['3', '1'],
  );
  assert.deepEqual(
    filterAndSortMedia(sample, { ...DEFAULT_FILTERS, mediaType: 'video' }).map((i) => i.id),
    ['2'],
  );
  assert.deepEqual(
    filterAndSortMedia(sample, { ...DEFAULT_FILTERS, query: 'sunset' }).map((i) => i.id),
    ['2'],
  );
  assert.deepEqual(
    filterAndSortMedia(sample, { ...DEFAULT_FILTERS, year: '2025', sortBy: 'oldest' }).map((i) => i.id),
    ['2'],
  );
  assert.deepEqual(extractAvailableYears(sample), ['2026', '2025']);

  const albums = buildAlbumSummaries(sample);
  assert.equal(albums.length, 2);
  assert.equal(albums[0].name, 'Diwali 2026');
  assert.equal(albums[0].count, 2);

  const members = buildMemberSummaries(sample);
  assert.equal(members[0].name, 'Mom');
  assert.equal(members[0].count, 2);
  assert.equal(members[1].name, 'Dad');
});

test('formatting helpers and folder deduplication behave accurately', () => {
  assert.equal(formatFileSize(1536), '2 KB');
  assert.equal(formatFileSize(5 * 1024 * 1024), '5.0 MB');
  assert.equal(formatVideoDuration(125000), '2:05');
  assert.equal(formatVideoDuration(0), null);
  assert.equal(getMemberInitials('Priya Verma'), 'PV');
  assert.equal(getMemberInitials('Mom'), 'MO');
  assert.equal(
    dedupeConnectedFolders([
      { id: '111111111111', label: 'Primary', addedAt: '2026-01-01' },
      { id: '111111111111', label: 'Duplicate', addedAt: '2026-01-02' },
    ]).length,
    1,
  );
});
