import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const supabase = createClient();
  const body = await req.json();
  if (!body.inspection_id) {
    return NextResponse.json({ error: 'inspection_id required' }, { status: 400 });
  }
  // Position = max(existing) + 1
  const { data: last } = await supabase
    .from('inspection_items')
    .select('position')
    .eq('inspection_id', body.inspection_id)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();
  const position = (last?.position ?? 0) + 1;

  const id = nanoid(16);
  const row = {
    id,
    inspection_id: body.inspection_id,
    room: body.room ?? '',
    name: body.name ?? '',
    condition: body.condition ?? 'good',
    notes: body.notes ?? '',
    photos: body.photos ?? [],
    position,
  };
  const { data, error } = await supabase.from('inspection_items').insert(row).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
