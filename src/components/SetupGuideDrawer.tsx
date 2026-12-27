import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SetupGuideDrawerProps {
  open: boolean;
  onClose: () => void;
}

type GuideTab = 'member-album' | 'album-only' | 'separate-drives';

const TEMPLATES: Record<GuideTab, { title: string; summary: string; tree: string; steps: string[] }> = {
  'member-album': {
    title: 'Member → Album',
    summary: 'Best when each person wants their own dedicated space inside one shared root folder.',
    tree: `Family Archive/
├── Mom/
│   ├── Diwali 2026/
│   └── Kerala Trip/
├── Dad/
│   └── Sunday Garden/
└── Priya/
    └── Graduation/`,
    steps: [
      'Create one folder called "Family Archive" in Google Drive.',
      'Share it (Viewer or Editor access) with every family member’s Gmail address.',
      'Ask each member to create a folder with their name, and drop event folders inside it.',
      'Paste the "Family Archive" folder link in Kinsfolk and share the generated URL on WhatsApp.',
    ],
  },
  'album-only': {
    title: 'Album Only',
    summary: 'Simplest when everyone drops photos from the same event together into shared album folders.',
    tree: `Family Archive/
├── Diwali 2026/
│   ├── IMG_1021.jpg  (uploaded by Mom)
│   └── VID_2044.mp4  (uploaded by Rohan)
└── Goa Trip 2026/
    └── sunset.jpg    (uploaded by Dad)`,
    steps: [
      'Create event folders directly inside your shared "Family Archive" folder.',
      'Everyone uploads their favorite photos and videos straight into the matching event folder.',
      'Kinsfolk reads each file’s Google Drive uploader name automatically so Member filtering still works.',
    ],
  },
  'separate-drives': {
    title: 'Separate Drives',
    summary: 'Maximize free storage: every family member uses their own free 15 GB Google Drive account.',
    tree: `Mom's Drive  → "Mom Archive" (shared with family)
Dad's Drive  → "Dad Archive" (shared with family)
Sister Drive → "Wedding Raw" (shared with family)

Connect all three links in Manage Folders.`,
    steps: [
      'Each family member keeps their own folder in their own Google Drive (free 15 GB each).',
      'They share their folder link with the other family members’ Gmail addresses.',
      'In Kinsfolk, open Manage Folders and connect each folder—all memories merge into one timeline.',
      'Copy the single shareable link so relatives load all connected folders automatically.',
    ],
  },
};

export function SetupGuideDrawer({ open, onClose }: SetupGuideDrawerProps) {
  const [tab, setTab] = useState<GuideTab>('member-album');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const active = TEMPLATES[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.tree);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[#27272A] bg-[#0B0B0D]">
        <div className="flex items-center justify-between border-b border-[#27272A] px-6 py-5">
          <div>
            <h2 id="setup-guide-title" className="font-display text-2xl font-medium text-[#F4F4F5]">
              Shared Drive Setup Guide
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Two-minute one-time setup · Free forever
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#27272A] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div
            role="tablist"
            aria-label="Recommended folder layouts"
            className="grid grid-cols-3 gap-1 rounded-lg bg-[#111113] p-1"
          >
            {(Object.keys(TEMPLATES) as GuideTab[]).map((key) => {
              const selected = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(key)}
                  className={`rounded-md px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#18181B] text-[#F2B705]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  {TEMPLATES[key].title}
                </button>
              );
            })}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#A1A1AA]">{active.summary}</p>

          <div className="mt-5 rounded-lg border border-[#27272A] bg-[#050505]">
            <div className="flex items-center justify-between border-b border-[#27272A] px-4 py-2.5">
              <span className="font-mono text-xs text-[#A1A1AA]">Folder structure</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:text-[#F2B705] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#F2B705]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-[#E4E4E7]">
              {active.tree}
            </pre>
          </div>

          <ol className="mt-6 space-y-4">
            {active.steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed text-[#D4D4D8]">
                <span className="font-mono text-xs font-medium text-[#F2B705] tabular-nums pt-1">
                  0{index + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-8 border-t border-[#27272A] pt-6">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              Moving keeper photos from Google Photos?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Because Google restricts automatic background access to full Google Photos libraries, download or share your best event albums into your shared Google Drive folder. They stay in original quality and appear automatically inside Kinsfolk for every family member.
            </p>
          </div>
        </div>

        <div className="border-t border-[#27272A] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-md bg-[#18181B] py-2.5 text-sm font-medium text-[#F4F4F5] transition-colors hover:bg-[#27272A] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
