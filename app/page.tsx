'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ClipboardCheck, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  async function createInspection() {
    setCreating(true);
    try {
      const res = await fetch('/api/inspections', { method: 'POST' });
      if (!res.ok) {
        const body = await res.text();
        setCreating(false);
        alert(`Could not create inspection (HTTP ${res.status}). ${body.slice(0, 200)}`);
        return;
      }
      const { id } = await res.json();
      router.push(`/i/${id}`);
    } catch (err) {
      setCreating(false);
      alert(`Network error: ${(err as Error).message}`);
    }
  }

  return (
    <main className="min-h-dvh flex flex-col">
      <header className="safe-top px-6 pt-10 pb-4">
        <div className="flex items-center gap-2 text-ink-muted text-sm">
          <ClipboardCheck className="size-4" />
          <span>Move-in Inspection</span>
        </div>
      </header>

      <section className="px-6 flex-1 flex flex-col justify-center max-w-xl mx-auto w-full">
        <h1 className="text-4xl font-semibold tracking-tight text-ink">
          Document the way you found it.
        </h1>
        <p className="mt-4 text-ink-muted text-lg leading-relaxed">
          Walk through the unit, add items with photos and notes,
          share a link with your landlord, or export a tidy PDF.
        </p>

        <button
          onClick={createInspection}
          disabled={creating}
          className="mt-10 inline-flex items-center justify-between gap-3 rounded-2xl bg-ink text-paper px-5 py-4 text-base font-medium shadow-card hover:bg-ink-soft transition disabled:opacity-50"
        >
          <span>{creating ? 'Creating…' : 'Start a new inspection'}</span>
          <ArrowRight className="size-5" />
        </button>

        <p className="mt-3 text-sm text-ink-muted">
          A private link is generated. Anyone with the link can view and edit.
        </p>
      </section>

      <footer className="px-6 py-8 text-xs text-ink-muted text-center">
        Built with Next.js + Vercel Blob
      </footer>
    </main>
  );
}
