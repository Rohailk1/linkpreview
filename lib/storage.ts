import { head, put, list } from '@vercel/blob';
import type { Inspection } from './types';

const INSPECTION_PATH = (id: string) => `inspections/${id}.json`;

const PUT_OPTS = {
  access: 'public' as const,
  addRandomSuffix: false,
  allowOverwrite: true,
  contentType: 'application/json; charset=utf-8',
  cacheControlMaxAge: 0,
};

export async function readInspection(id: string): Promise<Inspection | null> {
  const pathname = INSPECTION_PATH(id);
  let url: string;
  try {
    const meta = await head(pathname);
    url = meta.url;
  } catch {
    return null;
  }
  const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return (await res.json()) as Inspection;
}

export async function writeInspection(inspection: Inspection): Promise<void> {
  inspection.updated_at = new Date().toISOString();
  await put(INSPECTION_PATH(inspection.id), JSON.stringify(inspection), PUT_OPTS);
}

export async function inspectionExists(id: string): Promise<boolean> {
  try {
    await head(INSPECTION_PATH(id));
    return true;
  } catch {
    return false;
  }
}

// Optional: list all inspections (for a future "recent" view). Not used yet.
export async function listInspections() {
  return list({ prefix: 'inspections/' });
}
