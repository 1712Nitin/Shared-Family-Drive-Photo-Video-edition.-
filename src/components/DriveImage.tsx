import { Film, ImageOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DriveAuthError, fetchDriveMediaBlobUrl } from '../services/driveClient';
import type { MediaItem } from '../types/gallery';

interface DriveImageProps {
  item: MediaItem;
  accessToken: string;
  size?: number;
  className?: string;
  eager?: boolean;
  onAuthExpired?: () => void;
}

export function DriveImage({
  item,
  accessToken,
  size = 640,
  className = 'h-full w-full object-cover',
  eager = false,
  onAuthExpired,
}: DriveImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(eager);
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (eager || shouldLoad) return;
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, shouldLoad]);

  useEffect(() => {
    if (!shouldLoad || !accessToken) return;
    let active = true;
    setFailed(false);

    fetchDriveMediaBlobUrl(accessToken, item, size)
      .then((blobUrl) => {
        if (!active) return;
        if (blobUrl) {
          setSrc(blobUrl);
        } else {
          setFailed(true);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof DriveAuthError) {
          onAuthExpired?.();
        } else {
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [shouldLoad, accessToken, item, size, onAuthExpired]);

  if (src) {
    return (
      <img
        src={src}
        alt={item.name}
        referrerPolicy="no-referrer"
        className={className}
        loading={eager ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`flex h-full w-full flex-col items-center justify-center bg-[#111113] p-4 text-center ${
        failed ? '' : 'animate-pulse'
      }`}
    >
      {failed ? (
        <>
          {item.kind === 'video' ? (
            <Film className="mb-2 h-6 w-6 text-[#A1A1AA]" aria-hidden="true" />
          ) : (
            <ImageOff className="mb-2 h-6 w-6 text-[#A1A1AA]" aria-hidden="true" />
          )}
          <span className="line-clamp-2 max-w-[180px] text-xs text-[#A1A1AA]">
            {item.name}
          </span>
        </>
      ) : (
        <span className="sr-only">Loading preview for {item.name}</span>
      )}
    </div>
  );
}
