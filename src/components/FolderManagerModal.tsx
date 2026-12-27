import { Check, Copy, FolderPlus, Loader2, LogOut, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { DriveAuthError, listDriveFolderCandidates } from '../services/driveClient';
import type { ConnectedFolder, SharedFolderCandidate } from '../types/gallery';
import {
  buildShareableFolderUrl,
  formatMediaDate,
  parseDriveFolderId,
} from '../utils/galleryLogic';

interface FolderManagerModalProps {
  open: boolean;
  onClose: () => void;
  accessToken: string;
  userEmail: string | null;
  connectedFolders: ConnectedFolder[];
  onAddFolderById: (folderId: string, customLabel?: string) => Promise<void>;
  onRemoveFolder: (folderId: string) => void;
  onSignOut: () => void;
  onAuthExpired: () => void;
}

export function FolderManagerModal({
  open,
  onClose,
  accessToken,
  userEmail,
  connectedFolders,
  onAddFolderById,
  onRemoveFolder,
  onSignOut,
  onAuthExpired,
}: FolderManagerModalProps) {
  const [urlInput, setUrlInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [browseMode, setBrowseMode] = useState<'shared' | 'owned'>('shared');
  const [candidates, setCandidates] = useState<SharedFolderCandidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [candidateError, setCandidateError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !accessToken) return;
    const controller = new AbortController();
    setLoadingCandidates(true);
    setCandidateError(null);

    listDriveFolderCandidates(accessToken, browseMode, controller.signal)
      .then((list) => setCandidates(list))
      .catch((err) => {
        if ((err as Error)?.name === 'AbortError') return;
        if (err instanceof DriveAuthError) {
          onAuthExpired();
        } else {
          setCandidateError((err as Error).message || 'Could not list Google Drive folders.');
        }
      })
      .finally(() => setLoadingCandidates(false));

    return () => controller.abort();
  }, [open, accessToken, browseMode, onAuthExpired]);

  if (!open) return null;

  const connectedIds = new Set(connectedFolders.map((f) => f.id));
  const shareUrl = buildShareableFolderUrl(
    window.location.origin,
    window.location.pathname,
    connectedFolders.map((f) => f.id),
  );

  const handleManualAdd = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const id = parseDriveFolderId(urlInput);
    if (!id) {
      setFormError('Enter a valid Google Drive folder URL or folder ID.');
      return;
    }
    if (connectedIds.has(id)) {
      setFormError('That folder is already connected.');
      return;
    }

    setAdding(true);
    try {
      await onAddFolderById(id);
      setUrlInput('');
    } catch (err) {
      setFormError((err as Error).message || 'Unable to connect that folder.');
    } finally {
      setAdding(false);
    }
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folder-manager-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#27272A] bg-[#0B0B0D]">
        <div className="flex items-center justify-between border-b border-[#27272A] px-6 py-5">
          <div>
            <h2 id="folder-manager-title" className="font-display text-2xl font-medium text-[#F4F4F5]">
              Manage Connected Folders
            </h2>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              {userEmail ? `Signed in as ${userEmail}` : 'Connected to Google Drive'} · Read-only bookmarks
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close folder manager"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#27272A] text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* Add by pasted link */}
          <section>
            <label htmlFor="folder-url-input" className="block text-sm font-medium text-[#F4F4F5]">
              Add folder by Google Drive link or ID
            </label>
            <form onSubmit={handleManualAdd} className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="folder-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="h-10 flex-1 rounded-md border border-[#27272A] bg-[#111113] px-3.5 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F2B705] focus:outline-none"
              />
              <button
                type="submit"
                disabled={adding}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#F2B705] px-4 text-sm font-semibold text-[#050505] hover:bg-[#FACC15] disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <FolderPlus className="h-4 w-4" />}
                Add
              </button>
            </form>
            {formError && (
              <p role="alert" className="mt-2 text-xs text-red-300">
                {formError}
              </p>
            )}
          </section>

          {/* Connected folders + share URL */}
          <section className="border-t border-[#27272A] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">
                Connected ({connectedFolders.length})
              </h3>
              {connectedFolders.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F2B705] transition-colors hover:text-[#FACC15] cursor-pointer"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedLink ? 'Share link copied' : 'Copy family share link'}
                </button>
              )}
            </div>

            {connectedFolders.length === 0 ? (
              <p className="mt-3 text-sm text-[#A1A1AA]">
                No folders connected yet. Add a link above or choose one below.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#27272A]/70 border-y border-[#27272A]/70">
                {connectedFolders.map((folder) => (
                  <li key={folder.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F4F4F5]">{folder.label}</p>
                      <p className="truncate font-mono text-xs text-[#A1A1AA]">{folder.id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveFolder(folder.id)}
                      aria-label={`Disconnect ${folder.label}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2.5 text-xs text-[#71717A]">
              Disconnecting a folder only removes the bookmark from this browser—files in Google Drive are never touched.
            </p>
          </section>

          {/* Browse shared / owned Drive folders */}
          <section className="border-t border-[#27272A] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">Pick from Google Drive</h3>
              <div className="flex items-center gap-1 rounded-md bg-[#111113] p-1">
                <button
                  type="button"
                  onClick={() => setBrowseMode('shared')}
                  className={`rounded px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    browseMode === 'shared'
                      ? 'bg-[#18181B] text-[#F2B705]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  Shared with me
                </button>
                <button
                  type="button"
                  onClick={() => setBrowseMode('owned')}
                  className={`rounded px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    browseMode === 'owned'
                      ? 'bg-[#18181B] text-[#F2B705]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  My Drive
                </button>
              </div>
            </div>

            {loadingCandidates ? (
              <div className="mt-4 flex items-center gap-2 text-sm text-[#A1A1AA]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Scanning Google Drive folders…
              </div>
            ) : candidateError ? (
              <p role="alert" className="mt-4 text-sm text-red-300">
                {candidateError}
              </p>
            ) : candidates.length === 0 ? (
              <p className="mt-4 text-sm text-[#A1A1AA]">
                {browseMode === 'shared'
                  ? 'No shared folders found yet. Ask a family member to share their archive folder with your Gmail.'
                  : 'No folders found in your Drive yet.'}
              </p>
            ) : (
              <ul className="mt-3 max-h-60 divide-y divide-[#27272A]/70 overflow-y-auto border-y border-[#27272A]/70">
                {candidates.map((cand) => {
                  const isAdded = connectedIds.has(cand.id);
                  return (
                    <li key={cand.id} className="flex items-center justify-between gap-4 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-[#F4F4F5]">{cand.name}</p>
                        <p className="truncate text-xs text-[#A1A1AA]">
                          {cand.ownerName}
                          {cand.modifiedTime ? ` · ${formatMediaDate(cand.modifiedTime)}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isAdded}
                        onClick={() => onAddFolderById(cand.id, cand.name)}
                        className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          isAdded
                            ? 'text-[#A1A1AA] cursor-default'
                            : 'border border-[#27272A] bg-[#111113] text-[#F4F4F5] hover:border-[#F2B705]/60 hover:text-[#F2B705] cursor-pointer'
                        }`}
                      >
                        {isAdded ? 'Connected' : 'Connect'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-[#27272A] px-6 py-4">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#18181B] px-5 py-2 text-sm font-medium text-[#F4F4F5] transition-colors hover:bg-[#27272A] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
