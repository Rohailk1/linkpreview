import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Inspection not found</h1>
      <p className="mt-3 text-ink-muted">
        The link may be broken, or the inspection was deleted.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-ink text-paper px-5 py-3 font-medium hover:bg-ink-soft"
      >
        Start a new inspection
      </Link>
    </main>
  );
}
