'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import type { Condition, InspectionItem } from '@/lib/types';
import { CONDITIONS, conditionMeta } from '@/lib/conditions';
import { PhotoUpload } from './PhotoUpload';

type Props = {
  item: InspectionItem;
  inspectionId: string;
  knownRooms: string[];
  onPatch: (patch: Partial<InspectionItem>) => void;
  onDelete: () => void;
};

export function ItemRow({ item, inspectionId, knownRooms, onPatch, onDelete }: Props) {
  const [open, setOpen] = useState(!item.name);
  const meta = conditionMeta(item.condition);

  return (
    <li className="rounded-2xl bg-paper-card/60 border border-zinc-200/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((x) => !x)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-paper-card transition"
      >
        <span className={`size-2 rounded-full ${meta.dot} shrink-0`} />
        <div className="flex-1 min-w-0">
          <div className="font-medium text-ink truncate">
            {item.name || <span className="text-ink-muted/70">Untitled item</span>}
          </div>
          {(item.room || item.notes) && (
            <div className="text-xs text-ink-muted truncate">
              {[item.room, item.notes].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>
        {item.photos.length > 0 && (
          <span className="text-xs text-ink-muted">{item.photos.length} 📷</span>
        )}
        {open ? <ChevronDown className="size-4 text-ink-muted" /> : <ChevronRight className="size-4 text-ink-muted" />}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-zinc-200/60">
          <input
            value={item.name}
            onChange={(e) => onPatch({ name: e.target.value })}
            placeholder="Item name (e.g. Living room wall)"
            className="w-full text-base font-medium text-ink placeholder:text-ink-muted/50 focus:outline-none bg-transparent"
          />

          <div className="flex flex-wrap gap-2">
            <RoomInput
              value={item.room}
              suggestions={knownRooms}
              onChange={(v) => onPatch({ room: v })}
            />
            <ConditionPicker
              value={item.condition}
              onChange={(v) => onPatch({ condition: v })}
            />
          </div>

          <textarea
            value={item.notes}
            onChange={(e) => onPatch({ notes: e.target.value })}
            placeholder="Notes — describe the condition, marks, scratches, etc."
            rows={2}
            className="w-full text-sm text-ink-soft placeholder:text-ink-muted/50 focus:outline-none bg-transparent resize-none"
          />

          <PhotoUpload
            photos={item.photos}
            onChange={(photos) => onPatch({ photos })}
            itemId={item.id}
            inspectionId={inspectionId}
          />

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                if (confirm('Delete this item?')) onDelete();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-damaged transition"
            >
              <Trash2 className="size-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function RoomInput({
  value,
  suggestions,
  onChange,
}: {
  value: string;
  suggestions: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-white border border-zinc-200 px-2.5 py-1">
      <span className="text-xs text-ink-muted">Room</span>
      <input
        list="rooms-list"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="—"
        className="text-sm text-ink w-24 focus:outline-none"
      />
      <datalist id="rooms-list">
        {suggestions.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>
    </div>
  );
}

function ConditionPicker({ value, onChange }: { value: Condition; onChange: (v: Condition) => void }) {
  const meta = conditionMeta(value);
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Condition)}
        className={`appearance-none rounded-full bg-white border border-zinc-200 pl-6 pr-7 py-1 text-sm font-medium ${meta.text}`}
      >
        {CONDITIONS.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
      <span className={`absolute left-2.5 top-1/2 -translate-y-1/2 size-2 rounded-full ${meta.dot}`} />
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 size-3.5 text-ink-muted pointer-events-none" />
    </div>
  );
}
