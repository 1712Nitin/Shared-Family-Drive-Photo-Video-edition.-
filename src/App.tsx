/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlbumsView } from './components/AlbumsView';
import { EmptyConnectState } from './components/EmptyConnectState';
import { FolderManagerModal } from './components/FolderManagerModal';
import { GalleryView } from './components/GalleryView';
import { LightboxModal } from './components/LightboxModal';
import { MembersView } from './components/MembersView';
import { SetupGuideDrawer } from './components/SetupGuideDrawer';
import { SignedOutLanding } from './components/SignedOutLanding';
import { TopBar } from './components/TopBar';
import { clearAccessToken, googleSignIn, initAuth, logout } from './services/auth';
import {
  DriveAuthError,
  fetchFolderMetadata,
  indexConnectedFolders,
  revokeAllCachedBlobs,
} from './services/driveClient';
import {
  DEFAULT_FILTERS,
  type ConnectedFolder,
  type GalleryFilters,
  type IndexProgress,
  type MediaItem,
  type ViewMode,
} from './types/gallery';
import {
  loadSavedFolders,
  loadSortPreference,
  saveFolders,
  saveSortPreference,
} from './utils/folderStorage';
import {
  buildAlbumSummaries,
  buildMemberSummaries,
  dedupeConnectedFolders,
  extractAvailableYears,
  filterAndSortMedia,
  parseFolderIdsFromSearch,
} from './utils/galleryLogic';

export default function App() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ViewMode>('gallery');
  const [guideOpen, setGuideOpen] = useState(false);
  const [folderManagerOpen, setFolderManagerOpen] = useState(false);

  const [connectedFolders, setConnectedFolders] = useState<ConnectedFolder[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isIndexing, setIsIndexing] = useState(false);
  const [indexProgress, setIndexProgress] = useState<IndexProgress | null>(null);
  const [syncWarnings, setSyncWarnings] = useState<string[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [filters, setFilters] = useState<GalleryFilters>(() => ({
    ...DEFAULT_FILTERS,
    sortBy: loadSortPreference(),
  }));
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const urlFolderIds = useMemo(() => parseFolderIdsFromSearch(window.location.search), []);
  const abortRef = useRef<AbortController | null>(null);

  // Merge URL `?folder=` IDs with saved localStorage bookmarks (non-sensitive preferences).
  useEffect(() => {
    const saved = loadSavedFolders();
    const fromUrl: ConnectedFolder[] = urlFolderIds.map((id) => ({
      id,
      label: 'Shared Family Folder',
      addedAt: new Date().toISOString(),
    }));
    const merged = dedupeConnectedFolders([...fromUrl, ...saved]);
    setConnectedFolders(merged);
  }, [urlFolderIds]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      revokeAllCachedBlobs();
    };
  }, []);

  const handleAuthExpired = useCallback(() => {
    clearAccessToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice('Your Google session expired. Sign in again to keep viewing your family archive.');
  }, []);

  const syncFolders = useCallback(
    async (activeToken: string, foldersToSync: ConnectedFolder[]) => {
      abortRef.current?.abort();
      if (foldersToSync.length === 0) {
        setMediaItems([]);
        setSyncWarnings([]);
        setSyncError(null);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsIndexing(true);
      setSyncError(null);
      setSyncWarnings([]);
      setIndexProgress({ foldersScanned: 0, itemsFound: 0, currentFolderName: foldersToSync[0].label });

      try {
        // Resolve human folder names for any placeholder URL-imported entries
        const hydrated = await Promise.all(
          foldersToSync.map(async (folder) => {
            if (folder.label !== 'Shared Family Folder') return folder;
            try {
              const meta = await fetchFolderMetadata(activeToken, folder.id, controller.signal);
              return meta.name ? { ...folder, label: meta.name } : folder;
            } catch (err) {
              if (err instanceof DriveAuthError) throw err;
              return folder;
            }
          }),
        );

        const changedLabels = hydrated.some((h, idx) => h.label !== foldersToSync[idx]?.label);
        if (changedLabels && !controller.signal.aborted) {
          setConnectedFolders(hydrated);
          saveFolders(hydrated);
        }

        const result = await indexConnectedFolders(
          activeToken,
          hydrated,
          (progress) => setIndexProgress(progress),
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setMediaItems(result.items);
          setSyncWarnings(result.warnings);
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        if (err instanceof DriveAuthError) {
          handleAuthExpired();
        } else {
          setSyncError((err as Error).message || 'Could not load your Google Drive folders.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsIndexing(false);
          setIndexProgress(null);
        }
      }
    },
    [handleAuthExpired],
  );

  // Automatically sync when authenticated and folder list changes
  const folderIdsKey = connectedFolders.map((f) => f.id).join(',');
  useEffect(() => {
    if (!token || needsAuth) return;
    syncFolders(token, connectedFolders);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, needsAuth, folderIdsKey]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Sign in failed:', err);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    abortRef.current?.abort();
    revokeAllCachedBlobs();
    await logout();
    setMediaItems([]);
    setLightboxIndex(null);
    setFolderManagerOpen(false);
    setActiveView('gallery');
  };

  const handleAddFolderById = async (folderId: string, customLabel?: string) => {
    if (!token) throw new Error('Please sign in first.');
    let label = customLabel?.trim() || '';
    if (!label) {
      const meta = await fetchFolderMetadata(token, folderId);
      if (!meta.isFolder) {
        throw new Error('That link points to a single file, not a Google Drive folder.');
      }
      label = meta.name;
    }

    const updated = dedupeConnectedFolders([
      ...connectedFolders,
      { id: folderId, label, addedAt: new Date().toISOString() },
    ]);
    setConnectedFolders(updated);
    saveFolders(updated);
  };

  const handleRemoveFolder = (folderId: string) => {
    const updated = connectedFolders.filter((f) => f.id !== folderId);
    setConnectedFolders(updated);
    saveFolders(updated);
    setFilters(DEFAULT_FILTERS);
  };

  const handleUpdateFilters = (patch: Partial<GalleryFilters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      if (patch.sortBy) saveSortPreference(patch.sortBy);
      return next;
    });
  };

  const handleResetFilters = () => {
    setFilters((prev) => ({ ...DEFAULT_FILTERS, sortBy: prev.sortBy }));
  };

  const albums = useMemo(() => buildAlbumSummaries(mediaItems), [mediaItems]);
  const members = useMemo(() => buildMemberSummaries(mediaItems), [mediaItems]);
  const years = useMemo(() => extractAvailableYears(mediaItems), [mediaItems]);
  const filteredItems = useMemo(
    () => filterAndSortMedia(mediaItems, filters),
    [mediaItems, filters],
  );

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] text-[#A1A1AA]">
        <Loader2 className="h-6 w-6 animate-spin text-[#F2B705]" aria-hidden="true" />
        <p className="mt-3 text-xs font-medium tracking-wide">Checking Google session…</p>
      </div>
    );
  }

  const isAuthenticated = !needsAuth && Boolean(token);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F4F4F5]">
      <TopBar
        isAuthenticated={isAuthenticated}
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenFolderManager={() => setFolderManagerOpen(true)}
        onSignIn={handleLogin}
        isSigningIn={isLoggingIn}
      />

      {!isAuthenticated ? (
        <SignedOutLanding
          onSignIn={handleLogin}
          isSigningIn={isLoggingIn}
          notice={authNotice}
          onOpenGuide={() => setGuideOpen(true)}
          hasSharedUrlFolder={urlFolderIds.length > 0}
        />
      ) : connectedFolders.length === 0 ? (
        <EmptyConnectState
          userEmail={user?.email ?? null}
          onQuickAddFolder={(id) => handleAddFolderById(id)}
          onOpenFolderManager={() => setFolderManagerOpen(true)}
          onOpenGuide={() => setGuideOpen(true)}
        />
      ) : (
        <main>
          {syncError && (
            <div
              role="alert"
              className="mx-auto mt-6 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10"
            >
              <div className="flex w-full items-center justify-between gap-4 rounded-md border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
                <span>{syncError}</span>
                <button
                  type="button"
                  onClick={() => token && syncFolders(token, connectedFolders)}
                  className="shrink-0 rounded border border-red-400/40 px-3 py-1 text-xs font-medium hover:bg-red-900/40 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {activeView === 'gallery' && (
            <GalleryView
              items={mediaItems}
              filteredItems={filteredItems}
              members={members}
              albums={albums}
              years={years}
              filters={filters}
              onUpdateFilters={handleUpdateFilters}
              onResetFilters={handleResetFilters}
              onSelectItem={(item) => {
                const idx = filteredItems.findIndex((i) => i.id === item.id);
                if (idx >= 0) setLightboxIndex(idx);
              }}
              onRefresh={() => token && syncFolders(token, connectedFolders)}
              isIndexing={isIndexing}
              progress={indexProgress}
              warnings={syncWarnings}
              accessToken={token!}
              onAuthExpired={handleAuthExpired}
            />
          )}

          {activeView === 'albums' && (
            <AlbumsView
              albums={albums}
              accessToken={token!}
              onSelectAlbum={(albumId) => {
                handleUpdateFilters({ albumId, member: 'all' });
                setActiveView('gallery');
              }}
              onAuthExpired={handleAuthExpired}
            />
          )}

          {activeView === 'members' && (
            <MembersView
              members={members}
              onSelectMember={(memberName) => {
                handleUpdateFilters({ member: memberName, albumId: 'all' });
                setActiveView('gallery');
              }}
            />
          )}
        </main>
      )}

      <SetupGuideDrawer open={guideOpen} onClose={() => setGuideOpen(false)} />

      {isAuthenticated && token && (
        <FolderManagerModal
          open={folderManagerOpen}
          onClose={() => setFolderManagerOpen(false)}
          accessToken={token}
          userEmail={user?.email ?? null}
          connectedFolders={connectedFolders}
          onAddFolderById={handleAddFolderById}
          onRemoveFolder={handleRemoveFolder}
          onSignOut={handleSignOut}
          onAuthExpired={handleAuthExpired}
        />
      )}

      {isAuthenticated && token && lightboxIndex !== null && (
        <LightboxModal
          items={filteredItems}
          activeIndex={lightboxIndex}
          accessToken={token}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          onAuthExpired={handleAuthExpired}
        />
      )}
    </div>
  );
}
