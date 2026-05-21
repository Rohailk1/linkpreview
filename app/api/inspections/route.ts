import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { writeInspection } from '@/lib/storage';
import type { Inspection } from '@/lib/types';

export async function POST() {
  const id = nanoid(16);
  const now = new Date().toISOString();
  const inspection: Inspection = {
    id,
    title: '',
    address: '',
    items: [],
    created_at: now,
    updated_at: now,
  };
  try {
    await writeInspection(inspection);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
  return NextResponse.json({ id });
}
