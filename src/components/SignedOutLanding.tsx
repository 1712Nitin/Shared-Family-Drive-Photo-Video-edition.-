import { BookOpen, FolderGit2, ShieldCheck, Infinity as InfinityIcon } from 'lucide-react';

interface SignedOutLandingProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  notice: string | null;
  onOpenGuide: () => void;
  hasSharedUrlFolder: boolean;
}

export function GoogleSignInButton({
  onClick,
  disabled,
  label = 'Sign in with Google',
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="gsi-material-button"
    >
      <div className="gsi-material-button-content-wrapper">
        <div className="gsi-material-button-icon">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            style={{ display: 'block' }}
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
            <path fill="none" d="M0 0h48v48H0z" />
          </svg>
        </div>
        <span className="gsi-material-button-contents">{label}</span>
      </div>
    </button>
  );
}

/**
 * Architectural monochrome diagram showing shared Drive folders flowing into one viewer.
 * Avoids any fake/seeded user photos on the signed-out screen.
 */
function ArchiveTopologyDiagram() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full min-h-[340px] flex-col justify-between rounded-xl border border-[#27272A] bg-[#0B0B0D] p-6 sm:p-8"
    >
      <div className="flex items-center justify-between text-xs font-mono text-[#A1A1AA]">
        <span>Shared Drive Sources</span>
        <span>Read-Only</span>
      </div>

      <svg
        viewBox="0 0 460 260"
        className="my-6 h-auto w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Source member folders */}
        <rect x="8" y="18" width="168" height="56" rx="8" fill="#111113" stroke="#27272A" />
        <text x="24" y="42" fill="#F4F4F5" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
          Member Folder A
        </text>
        <text x="24" y="60" fill="#A1A1AA" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Albums · 15 GB Free
        </text>

        <rect x="8" y="102" width="168" height="56" rx="8" fill="#111113" stroke="#27272A" />
        <text x="24" y="126" fill="#F4F4F5" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
          Member Folder B
        </text>
        <text x="24" y="144" fill="#A1A1AA" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Albums · 15 GB Free
        </text>

        <rect x="8" y="186" width="168" height="56" rx="8" fill="#111113" stroke="#27272A" />
        <text x="24" y="210" fill="#F4F4F5" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
          Shared Family Root
        </text>
        <text x="24" y="228" fill="#A1A1AA" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Events · Originals
        </text>

        {/* Converging hairline paths */}
        <path d="M176 46 C 224 46, 224 130, 266 130" stroke="#3F3F46" strokeWidth="1.25" />
        <path d="M176 130 L 266 130" stroke="#F2B705" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M176 214 C 224 214, 224 130, 266 130" stroke="#3F3F46" strokeWidth="1.25" />

        {/* Unified dark cinema frame */}
        <rect x="266" y="34" width="186" height="192" rx="10" fill="#111113" stroke="#F2B705" strokeOpacity="0.65" />
        <text x="282" y="58" fill="#F4F4F5" fontSize="13" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
          Kinsfolk Viewing Room
        </text>
        <line x1="282" y1="68" x2="436" y2="68" stroke="#27272A" />

        {/* Abstract aspect frames */}
        <rect x="282" y="80" width="96" height="62" rx="4" fill="#18181B" stroke="#27272A" />
        <rect x="386" y="80" width="50" height="62" rx="4" fill="#18181B" stroke="#27272A" />
        <rect x="282" y="150" width="48" height="58" rx="4" fill="#18181B" stroke="#27272A" />
        <rect x="338" y="150" width="98" height="58" rx="4" fill="#18181B" stroke="#27272A" />
        <circle cx="304" cy="100" r="5" fill="#F2B705" fillOpacity="0.45" />
        <path d="M289 134 L310 112 L329 128 L348 106 L371 134" stroke="#3F3F46" strokeWidth="1.2" />
      </svg>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]">
        <span>No backend server</span>
        <span aria-hidden="true">·</span>
        <span>No storage cap</span>
        <span aria-hidden="true">·</span>
        <span>₹0 forever</span>
      </div>
    </div>
  );
}

export function SignedOutLanding({
  onSignIn,
  isSigningIn,
  notice,
  onOpenGuide,
  hasSharedUrlFolder,
}: SignedOutLandingProps) {
  return (
    <main id="top" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      {/* Split-screen hero */}
      <section className="grid items-stretch gap-10 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="mb-4 text-xs font-medium tracking-wide text-[#A1A1AA]">
            Family Photo &amp; Video Archive · Powered by Google Drive
          </p>

          <h1 className="font-display text-[clamp(2.5rem,4.3vw,3.85rem)] font-medium leading-[1.08] tracking-tight text-[#F4F4F5]">
            Every family memory, gathered in one quiet room.
          </h1>

          <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-[#A1A1AA]">
            Connect your family’s shared Google Drive folders and browse every photo and video together—filtered by family member and album. Zero server fees, zero paused databases, and read-only access so originals stay untouched forever.
          </p>

          {hasSharedUrlFolder && (
            <p className="mt-5 rounded-md border border-[#F2B705]/35 bg-[#F2B705]/8 px-4 py-3 text-sm text-[#F4F4F5]">
              A shared family archive link was detected. Sign in with Google to open it directly.
            </p>
          )}

          {notice && (
            <p
              role="alert"
              className="mt-5 rounded-md border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200"
            >
              {notice}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <GoogleSignInButton
              onClick={onSignIn}
              disabled={isSigningIn}
              label={isSigningIn ? 'Connecting Google Drive…' : 'Sign in with Google'}
            />
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-[#27272A] px-5 text-sm font-medium text-[#F4F4F5] transition-colors hover:border-[#3F3F46] hover:bg-[#111113] whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#F2B705]" />
              Folder setup guide
            </button>
          </div>

          <p className="mt-4 text-xs text-[#A1A1AA]">
            Requests read-only Google Drive permission solely inside your browser. Your access token is never stored in local storage.
          </p>
        </div>

        <div className="lg:col-span-6">
          <ArchiveTopologyDiagram />
        </div>
      </section>

      {/* Full-width 3-column architectural principles strip */}
      <section
        id="how-it-works"
        className="border-t border-[#27272A] py-14"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-medium text-[#F4F4F5] sm:text-4xl">
              Built to last on ₹0
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#A1A1AA]">
              Instead of uploading family photos to a third-party database that hits request or storage limits, Kinsfolk reads straight from Google Drive.
            </p>
          </div>
          <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
            01 — 03 Principles
          </span>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <article className="border-t border-[#27272A] pt-6">
            <InfinityIcon className="mb-4 h-5 w-5 text-[#F2B705]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Permanent &amp; limitless</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              No backend server to sleep, no Supabase quota to exhaust. Your photos stay inside Google Drive at original resolution, viewable from any browser.
            </p>
          </article>

          <article className="border-t border-[#27272A] pt-6">
            <FolderGit2 className="mb-4 h-5 w-5 text-[#F2B705]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Automatic member &amp; album sorting</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Organize by member folder and album, or drop photos into one shared album folder—Kinsfolk detects both subfolders and uploader names automatically.
            </p>
          </article>

          <article className="border-t border-[#27272A] pt-6">
            <ShieldCheck className="mb-4 h-5 w-5 text-[#F2B705]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Private, read-only access</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Each family member signs in with their own Google account and sees only folders shared with them. Nothing can ever be edited or deleted from here.
            </p>
          </article>
        </div>
      </section>

      {/* Honest alternatives comparison */}
      <section
        id="alternatives"
        className="border-t border-[#27272A] py-14 pb-20"
      >
        <h2 className="font-display text-3xl font-medium text-[#F4F4F5] sm:text-4xl">
          How this compares to alternatives
        </h2>
        <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#A1A1AA]">
          Google restricted third-party apps from passively reading full Google Photos libraries in 2025. Here is why shared Drive folders remain the most dependable zero-cost option.
        </p>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#27272A] text-xs font-medium text-[#A1A1AA]">
                <th className="py-3 pr-6">Approach</th>
                <th className="py-3 pr-6">Monthly cost</th>
                <th className="py-3 pr-6">Auto-aggregates family</th>
                <th className="py-3">Trade-off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]/70 text-[#F4F4F5]">
              <tr>
                <td className="py-4 pr-6 font-medium text-[#F2B705]">Shared Google Drive + Kinsfolk</td>
                <td className="py-4 pr-6 font-mono tabular-nums">₹0</td>
                <td className="py-4 pr-6">Yes</td>
                <td className="py-4 text-[#A1A1AA]">Members upload keeper folders to shared Drive.</td>
              </tr>
              <tr>
                <td className="py-4 pr-6 font-medium">Google Photos Shared Albums</td>
                <td className="py-4 pr-6 font-mono tabular-nums">₹0</td>
                <td className="py-4 pr-6">Inside Photos app only</td>
                <td className="py-4 text-[#A1A1AA]">Blocked from passive custom web app sync.</td>
              </tr>
              <tr>
                <td className="py-4 pr-6 font-medium">Self-Hosted (e.g., Immich)</td>
                <td className="py-4 pr-6 font-mono tabular-nums">Hardware + power</td>
                <td className="py-4 pr-6">Yes</td>
                <td className="py-4 text-[#A1A1AA]">Needs an always-on PC, backups, and upkeep.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <footer className="border-t border-[#27272A] py-8 text-xs text-[#A1A1AA]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span>Kinsfolk — Private family archive viewer</span>
          <span>Reads directly from Google Drive with user permission</span>
        </div>
      </footer>
    </main>
  );
}
