import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { ViewMode } from '../types/gallery';

interface TopBarProps {
  isAuthenticated: boolean;
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  onOpenGuide: () => void;
  onOpenFolderManager: () => void;
  onSignIn: () => void;
  isSigningIn: boolean;
}

export function TopBar({
  isAuthenticated,
  activeView,
  onChangeView,
  onOpenGuide,
  onOpenFolderManager,
  onSignIn,
  isSigningIn,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; active: boolean; action: () => void }> = isAuthenticated
    ? [
        { label: 'Gallery', active: activeView === 'gallery', action: () => onChangeView('gallery') },
        { label: 'Albums', active: activeView === 'albums', action: () => onChangeView('albums') },
        { label: 'Members', active: activeView === 'members', action: () => onChangeView('members') },
        { label: 'Guide', active: false, action: onOpenGuide },
      ]
    : [
        { label: 'Overview', active: true, action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
        { label: 'How it works', active: false, action: () => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }) },
        { label: 'Alternatives', active: false, action: () => document.getElementById('alternatives')?.scrollIntoView({ behavior: 'smooth' }) },
        { label: 'Guide', active: false, action: onOpenGuide },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#27272A]/80 bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (isAuthenticated) onChangeView('gallery');
            else window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-2xl font-medium tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors hover:text-[#F2B705]"
        >
          Kinsfolk
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                item.active
                  ? 'text-[#F4F4F5]'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {item.label}
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#F2B705]"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={isAuthenticated ? onOpenFolderManager : onSignIn}
            disabled={!isAuthenticated && isSigningIn}
            className="rounded-md border border-[#27272A] bg-[#111113] px-4 py-2 text-sm font-medium text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors hover:border-[#F2B705]/60 hover:text-[#F2B705] disabled:opacity-60 cursor-pointer"
          >
            {isAuthenticated ? 'Manage Folders' : isSigningIn ? 'Signing in…' : 'Sign in'}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#27272A] text-[#F4F4F5] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#27272A] bg-[#0B0B0D] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  item.action();
                  setMobileMenuOpen(false);
                }}
                className={`min-h-[44px] px-3 text-left text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  item.active
                    ? 'bg-[#18181B] text-[#F2B705]'
                    : 'text-[#A1A1AA] hover:bg-[#111113] hover:text-[#F4F4F5]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
