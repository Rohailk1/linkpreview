'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { Condition, Inspection, InspectionItem } from '@/lib/types';
import { ItemRow } from './ItemRow';
import { FilterBar } from './FilterBar';
import { ShareButton } from './ShareButton';
import { ExportButton } from './ExportButton';

const POLL_INTERVAL_MS = 3500;

export function InspectionView({ initial }: { initial: Inspection }) {
  const [title, setTitle] = useState(initial.title);
  const [address, setAddress] = useState(initial.address);
  const [items, setItems] = useState<InspectionItem[]>(initial.items);
  const [roomFilter, setRoomFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'' | Condition>('');
  const [adding, setAdding] = useState(false);

  // Track items the user is actively editing so we don't clobber on poll.
  const dirtyIds = useRef<Set<string>>(new Set());
  const headerDirty = useRef<{ title: boolean; address: boolean }>({ title: false, address: false });
  const headerSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Polling reconcile
  useEffect(() => {
    let alive = true;
    async function poll() {
      try {
        const res = await fetch(`/api/inspections/${initial.id}`, { cache: 'no-store' });
        if (!res.ok || !alive) return;
        const server = (await res.json()) as Inspection;

        // Header fields: only adopt server value if user isn't actively editing.
        if (!headerDirty.current.title) setTitle((cur) => (cur === server.title ? cur : server.title));
        if (!headerDirty.current.address) setAddress((cur) => (cur === server.address ? cur : server.address));

        // Items: merge — for each server item, replace local copy unless it's dirty.
        setItems((local) => {
          const localById = new Map(local.map((i) => [i.id, i]));
          const merged: InspectionItem[] = [];
          for (const s of server.items) {
            const l = localById.get(s.id);
            if (l && dirtyIds.current.has(s.id)) {
              merged.push(l);
            } else {
              merged.push(s);
            }
          }
          // Include any local-only optimistic items (e.g. tmp-) that haven't reached server yet.
          for (const l of local) {
            if (!merged.some((m) => m.id === l.id)) merged.push(l);
          }
          merged.sort((a, b) => a.position - b.position);
          return merged;
        });
      } catch {
        // Ignore transient errors
      }
    }
    const t = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [initial.id]);

  const saveHeader = useCallback(
    (patch: { title?: string; address?: string }) => {
      if (patch.title !== undefined) headerDirty.current.title = true;
      if (patch.address !== undefined) headerDirty.current.address = true;
      if (headerSaveTimer.current) clearTimeout(headerSaveTimer.current);
      headerSaveTimer.current = setTimeout(async () => {
        try {
          await fetch(`/api/inspections/${initial.id}`, {
            method: 'PATCH',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(patch),
          });
        } finally {
          headerDirty.current.title = false;
          headerDirty.current.address = false;
        }
      }, 500);
    },
    [initial.id],
  );

  async function addItem() {
    setAdding(true);
    const tmpId = `tmp-${Date.now()}`;
    const now = new Date().toISOString();
    const optimistic: InspectionItem = {
      id: tmpId,
      room: roomFilter || '',
      name: '',
      condition: 'good',
      notes: '',
      photos: [],
      position: (items.at(-1)?.position ?? 0) + 1,
      created_at: now,
      updated_at: now,
    };
    setItems((prev) => [...prev, optimistic]);
    dirtyIds.current.add(tmpId);
    try {
      const res = await fetch(`/api/inspections/${initial.id}/items`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ room: optimistic.room }),
      });
      const created = (await res.json()) as InspectionItem;
      setItems((prev) => prev.map((i) => (i.id === tmpId ? created : i)));
      dirtyIds.current.delete(tmpId);
    } catch {
      setItems((prev) => prev.filter((i) => i.id !== tmpId));
      dirtyIds.current.delete(tmpId);
    } finally {
      setAdding(false);
    }
  }

  // Per-item debounced PATCH
  const patchTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  function patchItem(id: string, patch: Partial<InspectionItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    if (id.startsWith('tmp-')) return; // wait for server to assign id
    dirtyIds.current.add(id);
    const existing = patchTimers.current.get(id);
    if (existing) clearTimeout(existing);
    const t = setTimeout(async () => {
      try {
        await fetch(`/api/inspections/${initial.id}/items/${id}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(patch),
        });
      } finally {
        dirtyIds.current.delete(id);
      }
    }, 450);
    patchTimers.current.set(id, t);
  }

  function deleteItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (id.startsWith('tmp-')) return;
    fetch(`/api/inspections/${initial.id}/items/${id}`, { method: 'DELETE' }).catch(() => {});
  }

  const rooms = useMemo(() => {
    const set = new Set(items.map((i) => i.room).filter(Boolean));
    return Array.from(set).sort();
  }, [items]);

  const visible = useMemo(
    () =>
      items.filter(
        (i) =>
          (roomFilter === '' || i.room === roomFilter) &&
          (conditionFilter === '' || i.condition === conditionFilter),
      ),
    [items, roomFilter, conditionFilter],
  );

  return (
    <main className="min-h-dvh max-w-2xl mx-auto pb-32">
      <header className="safe-top px-5 pt-5 pb-2 flex items-center justify-between gap-3">
        <Link href="/" className="text-ink-muted hover:text-ink flex items-center gap-1 text-sm">
          <ChevronLeft className="size-4" />
          Home
        </Link>
        <div className="flex items-center gap-2">
          <ShareButton />
          <ExportButton inspection={{ ...initial, title, address, items }} />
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
          className="w-full text-3xl font-semibold tracking-tight text-ink placeholder:text-ink-muted/50 focus:outline-none bg-transparent"
        />
        <input
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            saveHeader({ address: e.target.value });
          }}
          placeholder="Unit address"
          className="mt-1 w-full text-base text-ink-muted placeholder:text-ink-muted/50 focus:outline-none bg-transparent"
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
            inspectionId={initial.id}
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
