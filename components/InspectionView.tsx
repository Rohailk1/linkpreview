'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Condition, Inspection, InspectionItem } from '@/lib/types';
import { ItemRow } from './ItemRow';
import { FilterBar } from './FilterBar';
import { ShareButton } from './ShareButton';
import { ExportButton } from './ExportButton';

type Props = {
  inspection: Inspection;
  initialItems: InspectionItem[];
};

export function InspectionView({ inspection, initialItems }: Props) {
  const [title, setTitle] = useState(inspection.title);
  const [address, setAddress] = useState(inspection.address);
  const [items, setItems] = useState<InspectionItem[]>(initialItems);
  const [roomFilter, setRoomFilter] = useState<string>('');
  const [conditionFilter, setConditionFilter] = useState<'' | Condition>('');
  const [adding, setAdding] = useState(false);

  const headerSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const supabase = useMemo(() => createClient(), []);

  // Realtime sync of items + inspection header
  useEffect(() => {
    const channel = supabase
      .channel(`inspection-${inspection.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inspection_items', filter: `inspection_id=eq.${inspection.id}` },
        (payload) => {
          setItems((prev) => {
            if (payload.eventType === 'INSERT') {
              const row = payload.new as InspectionItem;
              if (prev.some((i) => i.id === row.id)) return prev;
              return [...prev, row].sort((a, b) => a.position - b.position);
            }
            if (payload.eventType === 'UPDATE') {
              const row = payload.new as InspectionItem;
              return prev.map((i) => (i.id === row.id ? row : i)).sort((a, b) => a.position - b.position);
            }
            if (payload.eventType === 'DELETE') {
              const row = payload.old as InspectionItem;
              return prev.filter((i) => i.id !== row.id);
            }
            return prev;
          });
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'inspections', filter: `id=eq.${inspection.id}` },
        (payload) => {
          const row = payload.new as Inspection;
          setTitle((t) => (t === row.title ? t : row.title));
          setAddress((a) => (a === row.address ? a : row.address));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, inspection.id]);

  // Debounced save for header
  const saveHeader = useCallback(
    (patch: { title?: string; address?: string }) => {
      if (headerSaveTimer.current) clearTimeout(headerSaveTimer.current);
      headerSaveTimer.current = setTimeout(() => {
        fetch(`/api/inspections/${inspection.id}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(patch),
        }).catch(() => {});
      }, 400);
    },
    [inspection.id],
  );

  async function addItem() {
    setAdding(true);
    const optimistic: InspectionItem = {
      id: `tmp-${Date.now()}`,
      inspection_id: inspection.id,
      room: roomFilter || '',
      name: '',
      condition: 'good',
      notes: '',
      photos: [],
      position: (items.at(-1)?.position ?? 0) + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setItems((prev) => [...prev, optimistic]);
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          inspection_id: inspection.id,
          room: optimistic.room,
        }),
      });
      const created = (await res.json()) as InspectionItem;
      setItems((prev) => prev.map((i) => (i.id === optimistic.id ? created : i)));
    } catch {
      setItems((prev) => prev.filter((i) => i.id !== optimistic.id));
    } finally {
      setAdding(false);
    }
  }

  function patchItem(id: string, patch: Partial<InspectionItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    fetch(`/api/items/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
  }

  function deleteItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    fetch(`/api/items/${id}`, { method: 'DELETE' }).catch(() => {});
  }

  const rooms = useMemo(() => {
    const set = new Set(items.map((i) => i.room).filter(Boolean));
    return Array.from(set).sort();
  }, [items]);

  const visible = useMemo(() => {
    return items.filter(
      (i) =>
        (roomFilter === '' || i.room === roomFilter) &&
        (conditionFilter === '' || i.condition === conditionFilter),
    );
  }, [items, roomFilter, conditionFilter]);

  return (
    <main className="min-h-dvh max-w-2xl mx-auto pb-32">
      <header className="safe-top px-5 pt-5 pb-2 flex items-center justify-between gap-3">
        <Link href="/" className="text-ink-muted hover:text-ink flex items-center gap-1 text-sm">
          <ChevronLeft className="size-4" />
          Home
        </Link>
        <div className="flex items-center gap-2">
          <ShareButton />
          <ExportButton inspection={{ ...inspection, title, address }} items={items} />
        </div>
      </header>

      <section className="px-5 pt-4">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            saveHeader({ title: e.target.value });
          }}
          placeholder="Untitled inspection"
          className="w-full text-3xl font-semibold tracking-tight text-ink placeholder:text-ink-muted/50 focus:outline-none"
        />
        <input
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            saveHeader({ address: e.target.value });
          }}
          placeholder="Unit address"
          className="mt-1 w-full text-base text-ink-muted placeholder:text-ink-muted/50 focus:outline-none"
        />
      </section>

      <FilterBar
        rooms={rooms}
        roomFilter={roomFilter}
        onRoomFilter={setRoomFilter}
        conditionFilter={conditionFilter}
        onConditionFilter={setConditionFilter}
        counts={{ total: items.length, visible: visible.length }}
      />

      <ul className="px-5 mt-2 space-y-2">
        {visible.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            knownRooms={rooms}
            onPatch={(patch) => patchItem(item.id, patch)}
            onDelete={() => deleteItem(item.id)}
          />
        ))}
        {visible.length === 0 && (
          <li className="py-16 text-center text-ink-muted text-sm">
            {items.length === 0 ? 'No items yet. Tap + to add your first.' : 'No items match this filter.'}
          </li>
        )}
      </ul>

      <div className="fixed bottom-0 inset-x-0 safe-bottom px-5 pt-3 no-print">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={addItem}
            disabled={adding}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-ink text-paper py-4 text-base font-medium shadow-card hover:bg-ink-soft transition disabled:opacity-50"
          >
            <Plus className="size-5" />
            Add item
          </button>
        </div>
      </div>
    </main>
  );
}
