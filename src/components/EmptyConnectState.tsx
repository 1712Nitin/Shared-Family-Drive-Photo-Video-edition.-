import { BookOpen, FolderPlus, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { parseDriveFolderId } from '../utils/galleryLogic';

interface EmptyConnectStateProps {
  userEmail: string | null;
  onQuickAddFolder: (folderId: string) => Promise<void>;
  onOpenFolderManager: () => void;
  onOpenGuide: () => void;
}

export function EmptyConnectState({
  userEmail,
  onQuickAddFolder,
  onOpenFolderManager,
  onOpenGuide,
}: EmptyConnectStateProps) {
  const [input, setInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedId = parseDriveFolderId(input);
    if (!parsedId) {
      setError('Paste a valid Google Drive folder URL (e.g. drive.google.com/drive/folders/...) or folder ID.');
      return;
    }
    setSubmitting(true);
    try {
      await onQuickAddFolder(parsedId);
      setInput('');
    } catch (err) {
      setError((err as Error).message || 'Could not access that Google Drive folder.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-medium text-[#A1A1AA]">
        Signed in{userEmail ? ` as ${userEmail}` : ''}
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium text-[#F4F4F5] sm:text-5xl">
        Connect your family’s Google Drive
      </h1>
      <p className="mx-auto mt-4 max-w-[54ch] text-sm leading-relaxed text-[#A1A1AA]">
        Paste the link to any shared family folder below, or browse folders already shared with your Google account. Nothing is ever copied or modified.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="quick-folder-input" className="sr-only">
          Google Drive folder link or ID
        </label>
        <input
          id="quick-folder-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="https://drive.google.com/drive/folders/..."
          className="h-11 flex-1 rounded-md border border-[#27272A] bg-[#111113] px-4 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F2B705] focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#F2B705] px-5 text-sm font-semibold text-[#050505] transition-colors hover:bg-[#FACC15] disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Connect folder
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-left text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={onOpenFolderManager}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[#27272A] bg-[#111113] px-4 text-sm font-medium text-[#F4F4F5] transition-colors hover:border-[#F2B705]/60 hover:text-[#F2B705] cursor-pointer"
        >
          <FolderPlus className="h-4 w-4" />
          Browse shared folders
        </button>
        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[#27272A] px-4 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] cursor-pointer"
        >
          <BookOpen className="h-4 w-4" />
          Folder setup guide
        </button>
      </div>
    </section>
  );
}
