'use client';

import { useState } from 'react';
import { Check, Link as LinkIcon } from 'lucide-react';

export function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : '';
      if (navigator.share) {
        await navigator.share({ url, title: 'Move-in Inspection' });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // user dismissed share sheet, ignore
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 text-sm text-ink hover:text-ink-soft px-3 py-1.5 rounded-full border border-zinc-200 bg-white"
    >
      {copied ? <Check className="size-3.5 text-good" /> : <LinkIcon className="size-3.5" />}
      {copied ? 'Copied' : 'Share'}
    </button>
  );
}
