import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { readInspection, writeInspection } from '@/lib/storage';
import type { Condition, InspectionItem } from '@/lib/types';

const CONDITIONS = ['good', 'fair', 'poor', 'damaged'] as const;

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => ({}));
  const inspection = await readInspection(params.id);
  if (!inspection) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const now = new Date().toISOString();
  const lastPos = inspection.items.at(-1)?.position ?? 0;
  const condition: Condition = CONDITIONS.includes(body.condition) ? body.condition : 'good';

  const item: InspectionItem = {
    id: nanoid(16),
    room: typeof body.room === 'string' ? body.room : '',
    name: typeof body.name === 'string' ? body.name : '',
    condition,
    notes: typeof body.notes === 'string' ? body.notes : '',
    photos: Array.isArray(body.photos) ? body.photos.filter((p: unknown) => typeof p === 'string') : [],
    position: lastPos + 1,
    created_at: now,
    updated_at: now,
  };
  inspection.items.push(item);
  await writeInspection(inspection);
  return NextResponse.json(item);
}
