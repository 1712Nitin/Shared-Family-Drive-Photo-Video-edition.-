import type { AlbumSummary } from '../types/gallery';
import { formatMediaDate } from '../utils/galleryLogic';
import { DriveImage } from './DriveImage';

interface AlbumsViewProps {
  albums: AlbumSummary[];
  accessToken: string;
  onSelectAlbum: (albumId: string) => void;
  onAuthExpired: () => void;
}

export function AlbumsView({
  albums,
  accessToken,
  onSelectAlbum,
  onAuthExpired,
}: AlbumsViewProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="border-b border-[#27272A] pb-6">
        <h1 className="font-display text-4xl font-medium tracking-tight text-[#F4F4F5] sm:text-5xl">
          Albums
        </h1>
        <p className="mt-2 font-mono text-xs text-[#A1A1AA] tabular-nums">
          {albums.length} {albums.length === 1 ? 'album' : 'albums'} derived from your shared Google Drive folders
        </p>
      </div>

      {albums.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#27272A] bg-[#0B0B0D] px-6 py-20 text-center">
          <h2 className="font-display text-2xl font-medium text-[#F4F4F5]">No albums yet</h2>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Create event subfolders inside your shared Google Drive folder and refresh to see them here.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album, idx) => (
            <button
              key={album.id}
              type="button"
              onClick={() => onSelectAlbum(album.id)}
              className="group flex flex-col text-left focus-visible:outline-2 focus-visible:outline-[#F2B705] cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#111113]">
                <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                  <DriveImage
                    item={album.coverItem}
                    accessToken={accessToken}
                    size={720}
                    eager={idx < 6}
                    onAuthExpired={onAuthExpired}
                  />
                </div>
              </div>
              <div className="pt-3.5">
                <h2 className="truncate font-display text-2xl font-medium text-[#F4F4F5] transition-colors group-hover:text-[#F2B705]">
                  {album.name}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {album.count} {album.count === 1 ? 'item' : 'items'} · {formatMediaDate(album.latestDate)} · {album.contributors.length}{' '}
                  {album.contributors.length === 1 ? 'member' : 'members'}
                </p>
                <p className="mt-1 truncate text-xs text-[#71717A]">
                  {album.contributors.join(', ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
