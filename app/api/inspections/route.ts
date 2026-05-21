import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
  const supabase = createClient();
  const id = nanoid(16);
  const { error } = await supabase.from('inspections').insert({ id });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ id });
}
