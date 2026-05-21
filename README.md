# Move-in Inspection

A mobile-first web app for documenting move-in condition. Add items room by room, attach photos and notes, share a private link with anyone (they can edit too), or export a clean PDF for your records.

Built with Next.js (App Router) + Supabase. No accounts — the unguessable URL is the credential.

## Features

- Add inspection items with name, room, condition, notes, and photos
- Filter the list by room or condition
- Share a private URL — anyone with the link can edit (live-syncs via Supabase Realtime)
- Export to PDF with an optional "include photos" toggle
- Apple Notes-simple, Notion-clean visual language
- Mobile-first; works as a home-screen PWA-ish experience

## Stack

- **Next.js 14** (App Router, TypeScript) — UI + API routes
- **Supabase** — Postgres for inspections/items, Storage for photos, Realtime for live edit
- **@react-pdf/renderer** — client-side PDF generation
- **Tailwind CSS** — styling

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. From the project dashboard, copy the **Project URL** and **anon public key** (Settings → API).
3. Open the SQL editor and run [`supabase/schema.sql`](./supabase/schema.sql) to create the tables, RLS policies, and triggers.
4. Create a public storage bucket named `inspection-photos`:
   - Storage → New bucket → name `inspection-photos`, public ✔
   - Then add policies for anon insert/delete (see the comments at the bottom of `schema.sql`).
5. Enable realtime on `inspections` and `inspection_items`:
   - Database → Replication → `supabase_realtime` → toggle on both tables.

### 2. Configure environment

```bash
cp .env.local.example .env.local
# Edit .env.local with your Supabase URL and anon key.
```

### 3. Run locally

```bash
npm install
npm run dev
# http://localhost:3000
```

### 4. Deploy to Vercel

```bash
# Push this repo to GitHub, then in the Vercel dashboard:
# - Import the repo
# - Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY env vars
# - Deploy
```

## Access model

There are no user accounts. Each inspection lives at `/i/<nanoid>` where the ID is a 16-char unguessable string. Anyone with the link can read and write. This is intentional — the goal is friction-free sharing with a landlord or roommate. Don't paste the URL anywhere public.

## Project structure

```
app/
  page.tsx                 # Landing — "Start a new inspection"
  i/[id]/page.tsx          # Inspection editor
  api/
    inspections/route.ts          # POST create
    inspections/[id]/route.ts     # GET, PATCH header
    items/route.ts                # POST create item
    items/[id]/route.ts           # PATCH, DELETE item
components/
  InspectionView.tsx       # Top-level client component with realtime
  ItemRow.tsx              # Collapsible item with inline editing
  FilterBar.tsx            # Room + condition chips
  PhotoUpload.tsx          # Multi-image upload to Supabase Storage
  ShareButton.tsx          # Web Share API + clipboard fallback
  ExportButton.tsx         # PDF export modal w/ "include photos" toggle
lib/
  supabase/{client,server}.ts
  pdf.tsx                  # @react-pdf/renderer document
  types.ts, conditions.ts
supabase/
  schema.sql               # DB schema + RLS policies
```
