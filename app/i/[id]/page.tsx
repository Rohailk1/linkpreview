import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { InspectionView } from '@/components/InspectionView';
import type { Inspection, InspectionItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function InspectionPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: inspection } = await supabase
    .from('inspections')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!inspection) notFound();

  const { data: items } = await supabase
    .from('inspection_items')
    .select('*')
    .eq('inspection_id', params.id)
    .order('position', { ascending: true });

  return (
    <InspectionView
      inspection={inspection as Inspection}
      initialItems={(items ?? []) as InspectionItem[]}
    />
  );
}
