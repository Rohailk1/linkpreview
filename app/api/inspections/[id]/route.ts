import { NextResponse } from 'next/server';
import { readInspection, writeInspection } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const inspection = await readInspection(params.id);
  if (!inspection) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(inspection);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const inspection = await readInspection(params.id);
  if (!inspection) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (typeof body.title === 'string') inspection.title = body.title;
  if (typeof body.address === 'string') inspection.address = body.address;
  await writeInspection(inspection);
  return NextResponse.json(inspection);
}
