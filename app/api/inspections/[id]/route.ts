import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: inspection, error } = await supabase
    .from('inspections')
    .select('*')
    .eq('id', params.id)
    .single();
  if (error || !inspection) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const { data: items } = await supabase
    .from('inspection_items')
    .select('*')
    .eq('inspection_id', params.id)
    .order('position', { ascending: true });

  return NextResponse.json({ inspection, items: items ?? [] });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const body = await req.json();
  const patch: Record<string, unknown> = {};
  if (typeof body.title === 'string') patch.title = body.title;
  if (typeof body.address === 'string') patch.address = body.address;
  const { error } = await supabase.from('inspections').update(patch).eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
