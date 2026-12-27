import { Play, RefreshCw, Search, X } from 'lucide-react';
import type {
  AlbumSummary,
  GalleryFilters,
  IndexProgress,
  MediaItem,
  MemberSummary,
  SortOrder,
} from '../types/gallery';
import { formatMediaDate, formatVideoDuration } from '../utils/galleryLogic';
import { DriveImage } from './DriveImage';

interface GalleryViewProps {
  items: MediaItem[];
  filteredItems: MediaItem[];
  members: MemberSummary[];
  albums: AlbumSummary[];
  years: string[];
  filters: GalleryFilters;
  onUpdateFilters: (patch: Partial<GalleryFilters>) => void;
  onResetFilters: () => void;
  onSelectItem: (item: MediaItem) => void;
  onRefresh: () => void;
  isIndexing: boolean;
  progress: IndexProgress | null;
  warnings: string[];
  accessToken: string;
  onAuthExpired: () => void;
}

export function GalleryView({
  items,
  filteredItems,
  members,
  albums,
  years,
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectItem,
  onRefresh,
  isIndexing,
  progress,
  warnings,
  accessToken,
  onAuthExpired,
}: GalleryViewProps) {
  const hasActiveFilters =
    filters.member !== 'all' ||
    filters.albumId !== 'all' ||
    filters.mediaType !== 'all' ||
    filters.year !== 'all' ||
    filters.query.trim().length > 0;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      {/* Header row with title and quiet counts */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#27272A] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl font-medium tracking-tight text-[#F4F4F5] sm:text-5xl">
            Family Archive
          </h1>
          <p className="mt-2 font-mono text-xs text-[#A1A1AA] tabular-nums">
            {isIndexing && progress
              ? `Scanning ${progress.currentFolderName || 'folders'} · ${progress.itemsFound} items found`
              : `${filteredItems.length} of ${items.length} memories · ${members.length} members · ${albums.length} albums`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#27272A] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] whitespace-nowrap cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isIndexing}
            aria-label="Refresh family folders from Google Drive"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#27272A] bg-[#111113] px-3.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:border-[#F2B705]/60 hover:text-[#F2B705] disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isIndexing ? 'animate-spin' : ''}`} />
            {isIndexing ? 'Syncing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Inline filter toolbar (centerpiece: Member & Album filtering) */}
      <div className="flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Member filter */}
          <label className="flex items-center gap-2">
            <span className="sr-only">Filter by family member</span>
            <select
              value={filters.member}
              onChange={(e) => onUpdateFilters({ member: e.target.value })}
              className="h-9 rounded-md border border-[#27272A] bg-[#111113] px-3 text-xs font-medium text-[#F4F4F5] focus:border-[#F2B705] focus:outline-none cursor-pointer"
            >
              <option value="all">All members ({members.length})</option>
              {members.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} ({m.count})
                </option>
              ))}
            </select>
          </label>

          {/* Album filter */}
          <label className="flex items-center gap-2">
            <span className="sr-only">Filter by album</span>
            <select
              value={filters.albumId}
              onChange={(e) => onUpdateFilters({ albumId: e.target.value })}
              className="h-9 max-w-[240px] rounded-md border border-[#27272A] bg-[#111113] px-3 text-xs font-medium text-[#F4F4F5] focus:border-[#F2B705] focus:outline-none cursor-pointer"
            >
              <option value="all">All albums ({albums.length})</option>
              {albums.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.count})
                </option>
              ))}
            </select>
          </label>

          {/* Year filter */}
          {years.length > 0 && (
            <label className="flex items-center gap-2">
              <span className="sr-only">Filter by year</span>
              <select
                value={filters.year}
                onChange={(e) => onUpdateFilters({ year: e.target.value })}
                className="h-9 rounded-md border border-[#27272A] bg-[#111113] px-3 text-xs font-medium text-[#F4F4F5] focus:border-[#F2B705] focus:outline-none cursor-pointer"
              >
                <option value="all">All years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Media type segmented control */}
          <div
            role="group"
            aria-label="Filter by media type"
            className="flex items-center gap-1 rounded-md bg-[#111113] p-0.5 border border-[#27272A]"
          >
            {(['all', 'photo', 'video'] as const).map((kind) => {
              const active = filters.mediaType === kind;
              const label = kind === 'all' ? 'All' : kind === 'photo' ? 'Photos' : 'Videos';
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => onUpdateFilters({ mediaType: kind })}
                  className={`h-8 rounded px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#18181B] text-[#F2B705]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => onUpdateFilters({ query: e.target.value })}
              placeholder="Search filename, album…"
              aria-label="Search photos and videos"
              className="h-9 w-full rounded-md border border-[#27272A] bg-[#111113] pl-8 pr-3 text-xs text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F2B705] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2">
            <span className="sr-only">Sort order</span>
            <select
              value={filters.sortBy}
              onChange={(e) => onUpdateFilters({ sortBy: e.target.value as SortOrder })}
              className="h-9 rounded-md border border-[#27272A] bg-[#111113] px-3 text-xs font-medium text-[#F4F4F5] focus:border-[#F2B705] focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Filename A–Z</option>
            </select>
          </label>
        </div>
      </div>

      {/* Quick member filter buttons when multiple members exist */}
      {members.length > 1 && (
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onUpdateFilters({ member: 'all' })}
            className={`shrink-0 border-b-2 px-1 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filters.member === 'all'
                ? 'border-[#F2B705] text-[#F4F4F5]'
                : 'border-transparent text-[#A1A1AA] hover:text-[#F4F4F5]'
            }`}
          >
            Everyone
          </button>
          {members.map((member) => {
            const active = filters.member === member.name;
            return (
              <button
                key={member.name}
                type="button"
                onClick={() => onUpdateFilters({ member: active ? 'all' : member.name })}
                className={`shrink-0 border-b-2 px-1 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-[#F2B705] text-[#F2B705]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {member.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Non-fatal folder warnings */}
      {warnings.length > 0 && (
        <div className="mb-6 rounded-md border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
          {warnings[0]}
          {warnings.length > 1 ? ` (+${warnings.length - 1} more)` : ''}
        </div>
      )}

      {/* Loading skeleton */}
      {isIndexing && items.length === 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[4/3] animate-pulse rounded-lg bg-[#111113]"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#0B0B0D] px-6 py-20 text-center">
          <h2 className="font-display text-2xl font-medium text-[#F4F4F5]">
            {items.length === 0 ? 'No photos or videos found yet' : 'No matching memories'}
          </h2>
          <p className="mt-2 max-w-[46ch] text-sm text-[#A1A1AA]">
            {items.length === 0
              ? 'Upload images or videos into your connected Google Drive folder, then click Refresh.'
              : 'Try clearing a member, album, or search filter to see the rest of your archive.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 rounded-md bg-[#F2B705] px-4 py-2 text-xs font-semibold text-[#050505] hover:bg-[#FACC15] cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div
          data-testid="media-grid"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        >
          {filteredItems.map((item, idx) => {
            const duration = formatVideoDuration(item.durationMillis);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#111113] text-left focus-visible:outline-2 focus-visible:outline-[#F2B705] cursor-pointer"
              >
                <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                  <DriveImage
                    item={item}
                    accessToken={accessToken}
                    size={640}
                    eager={idx < 8}
                    onAuthExpired={onAuthExpired}
                  />
                </div>

                {item.kind === 'video' && (
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-1 font-mono text-[11px] font-medium text-[#F4F4F5] backdrop-blur-sm">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    {duration ?? 'Video'}
                  </span>
                )}

                {/* Measured gradient scrim on hover/focus */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <p className="truncate text-xs font-medium text-[#F4F4F5]">{item.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-[#D4D4D8]">
                    {item.memberName} · {item.albumName} · {formatMediaDate(item.capturedAt)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
