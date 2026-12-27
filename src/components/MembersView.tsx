import type { MemberSummary } from '../types/gallery';
import { formatMediaDate, getMemberInitials } from '../utils/galleryLogic';

interface MembersViewProps {
  members: MemberSummary[];
  onSelectMember: (memberName: string) => void;
}

export function MembersView({ members, onSelectMember }: MembersViewProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="border-b border-[#27272A] pb-6">
        <h1 className="font-display text-4xl font-medium tracking-tight text-[#F4F4F5] sm:text-5xl">
          Family Members
        </h1>
        <p className="mt-2 font-mono text-xs text-[#A1A1AA] tabular-nums">
          {members.length} {members.length === 1 ? 'contributor' : 'contributors'} detected from subfolders and Drive uploaders
        </p>
      </div>

      {members.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#27272A] bg-[#0B0B0D] px-6 py-20 text-center">
          <h2 className="font-display text-2xl font-medium text-[#F4F4F5]">No members yet</h2>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Once family members upload photos into shared folders, each contributor appears here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <button
              key={member.name}
              type="button"
              onClick={() => onSelectMember(member.name)}
              className="group flex flex-col justify-between rounded-xl border border-[#27272A] bg-[#0B0B0D] p-6 text-left transition-colors hover:border-[#F2B705]/60 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[#27272A] bg-[#18181B] font-display text-2xl font-medium text-[#F2B705]">
                  {getMemberInitials(member.name)}
                </div>
                <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {member.count} {member.count === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="mt-6">
                <h2 className="truncate font-display text-2xl font-medium text-[#F4F4F5] transition-colors group-hover:text-[#F2B705]">
                  {member.name}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {member.photoCount} photos · {member.videoCount} videos · {formatMediaDate(member.latestDate)}
                </p>
                <p className="mt-3 truncate text-xs text-[#71717A]">
                  Albums: {member.albums.join(', ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
