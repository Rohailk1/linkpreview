'use client';

import { useState } from 'react';
import { Download, FileDown, ImageOff, Image as ImageIcon, X } from 'lucide-react';
import type { Inspection, InspectionItem } from '@/lib/types';

type Props = {
  inspection: Inspection;
  items: InspectionItem[];
};

export function ExportButton({ inspection, items }: Props) {
  const [open, setOpen] = useState(false);
  const [includePhotos, setIncludePhotos] = useState(true);
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      // Lazy-load the PDF library so it doesn't ship with the main bundle.
      const [{ pdf }, { InspectionPDF }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/lib/pdf'),
      ]);
      const blob = await pdf(
        <InspectionPDF inspection={inspection} items={items} options={{ includePhotos }} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safe = (inspection.title || 'inspection').replace(/[^a-z0-9-_ ]/gi, '').trim() || 'inspection';
      a.href = url;
      a.download = `${safe}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setOpen(false);
    } catch (err) {
      console.error(err);
      alert('Could not generate PDF.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-sm text-paper bg-ink hover:bg-ink-soft px-3 py-1.5 rounded-full"
      >
        <FileDown className="size-3.5" />
        Export
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/30 flex items-end sm:items-center justify-center no-print"
          onClick={() => !busy && setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5 shadow-card"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Export PDF</h2>
              <button onClick={() => !busy && setOpen(false)} aria-label="Close">
                <X className="size-5 text-ink-muted" />
              </button>
            </div>

            <label className="flex items-center justify-between gap-3 py-3 cursor-pointer">
              <div className="flex items-center gap-3">
                {includePhotos ? <ImageIcon className="size-5 text-ink" /> : <ImageOff className="size-5 text-ink-muted" />}
                <div>
                  <div className="text-sm font-medium text-ink">Include photos</div>
                  <div className="text-xs text-ink-muted">Off = smaller, text-only PDF</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includePhotos}
                onChange={(e) => setIncludePhotos(e.target.checked)}
                className="size-5 accent-ink"
              />
            </label>

            <button
              type="button"
              onClick={download}
              disabled={busy || items.length === 0}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-ink text-paper py-3 text-base font-medium hover:bg-ink-soft transition disabled:opacity-50"
            >
              <Download className="size-4" />
              {busy ? 'Generating…' : items.length === 0 ? 'Nothing to export yet' : 'Download PDF'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
