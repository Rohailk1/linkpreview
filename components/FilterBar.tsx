'use client';

import { CONDITIONS } from '@/lib/conditions';
import type { Condition } from '@/lib/types';

type Props = {
  rooms: string[];
  roomFilter: string;
  onRoomFilter: (v: string) => void;
  conditionFilter: '' | Condition;
  onConditionFilter: (v: '' | Condition) => void;
  counts: { total: number; visible: number };
};

export function FilterBar({
  rooms,
  roomFilter,
  onRoomFilter,
  conditionFilter,
  onConditionFilter,
  counts,
}: Props) {
  if (counts.total === 0) return null;

  return (
    <div className="px-5 mt-5 no-print">
      <div className="flex items-center gap-2 overflow-x-auto -mx-5 px-5 pb-1">
        <Chip active={roomFilter === '' && conditionFilter === ''} onClick={() => { onRoomFilter(''); onConditionFilter(''); }}>
          All · {counts.total}
        </Chip>
        {rooms.length > 0 && (
          <span className="text-ink-muted/40 text-xs px-1 shrink-0">Room</span>
        )}
        {rooms.map((r) => (
          <Chip key={r} active={roomFilter === r} onClick={() => onRoomFilter(roomFilter === r ? '' : r)}>
            {r}
          </Chip>
        ))}
        <span className="text-ink-muted/40 text-xs px-1 shrink-0">Condition</span>
        {CONDITIONS.map((c) => (
          <Chip
            key={c.value}
            active={conditionFilter === c.value}
            onClick={() => onConditionFilter(conditionFilter === c.value ? '' : c.value)}
          >
            <span className={`inline-block size-1.5 rounded-full ${c.dot} mr-1.5 align-middle`} />
            {c.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 text-xs px-2.5 py-1 rounded-full border transition ${
        active
          ? 'bg-ink text-paper border-ink'
          : 'bg-white text-ink border-zinc-200 hover:bg-paper-card'
      }`}
    >
      {children}
    </button>
  );
}
