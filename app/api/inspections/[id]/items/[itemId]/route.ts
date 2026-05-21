import { NextResponse } from 'next/server';
import { readInspection, writeInspection } from '@/lib/storage';
import type { Condition, InspectionItem } from '@/lib/types';

const CONDITIONS = ['good', 'fair', 'poor', 'damaged'] as const;

type Params = { params: { id: string; itemId: string } };

export async function PATCH(req: Request, { params }: Params) {
  const body = await req.json().catch(() => ({}));
  const inspection = await readInspection(params.id);
  if (!inspection) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const item = inspection.items.find((i) => i.id === params.itemId);
  if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 });

  if (typeof body.name === 'string') item.name = body.name;
  if (typeof body.room === 'string') item.room = body.room;
  if (typeof body.notes === 'string') item.notes = body.notes;
  if (typeof body.condition === 'string' && CONDITIONS.includes(body.condition as Condition)) {
    item.condition = body.condition as Condition;
  }
  if (Array.isArray(body.photos)) {
    item.photos = body.photos.filter((p: unknown) => typeof p === 'string');
  }
  if (typeof body.position === 'number') item.position = body.position;
  item.updated_at = new Date().toISOString();

  inspection.items.sort((a, b) => a.position - b.position);
  await writeInspection(inspection);
  return NextResponse.json(item as InspectionItem);
}

export async function DELETE(_req: Request, { params }: Params) {
  const inspection = await readInspection(params.id);
  if (!inspection) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  inspection.items = inspection.items.filter((i) => i.id !== params.itemId);
  await writeInspection(inspection);
  return NextResponse.json({ ok: true });
}
