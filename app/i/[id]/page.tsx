import { notFound } from 'next/navigation';
import { readInspection } from '@/lib/storage';
import { InspectionView } from '@/components/InspectionView';

export const dynamic = 'force-dynamic';

export default async function InspectionPage({ params }: { params: { id: string } }) {
  const inspection = await readInspection(params.id);
  if (!inspection) notFound();
  return <InspectionView initial={inspection} />;
}
