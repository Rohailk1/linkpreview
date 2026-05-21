# Move-in Inspection

A mobile-first web app for documenting move-in condition. Add items room by room, attach photos and notes, share a private link with anyone (they can edit too), or export a clean PDF for your records.

Built with Next.js (App Router) on Vercel, with Vercel Blob for storage. No database, no extra accounts — just one Vercel project.

## Features

- Add inspection items with name, room, condition, notes, and photos
- Filter the list by room or condition
- Share a private URL — anyone with the link can edit
- Live-ish collab via 3-second polling (last writer wins, item-level granularity)
- Export to PDF with an optional "include photos" toggle
- Apple Notes-simple, Notion-clean visual language
- Mobile-first

## Stack

- **Next.js 14** (App Router, TypeScript)
- **Vercel Blob** — JSON state for each inspection + photo files
- **@react-pdf/renderer** — client-side PDF generation
- **Tailwind CSS** — styling

## Data model

One inspection = one JSON blob at `inspections/<id>.json`:

```json
{
  "id": "abc123…",
  "title": "Smith move-in",
  "address": "742 Evergreen Terrace",
  "items": [
    { "id": "...", "room": "Kitchen", "name": "Stove", "condition": "fair",
      "notes": "Scratch on front", "photos": ["https://…blob.vercel-storage.com/…"],
      "position": 1, "created_at": "...", "updated_at": "..." }
  ],
  "created_at": "...",
  "updated_at": "..."
}
```

Photos live at `photos/<inspectionId>/<itemId>/<timestamp>.jpg`.

## Setup

### 1. Create the Vercel Blob store

In your Vercel project: **Storage tab → Connect Database → Blob → Create**.

This auto-populates `BLOB_READ_WRITE_TOKEN` in your project's env vars across all environments.

### 2. Run locally

```bash
cp .env.local.example .env.local
# Paste BLOB_READ_WRITE_TOKEN from Vercel: Project Settings → Environment Variables
npm install
npm run dev
# http://localhost:3000
```

### 3. Deploy

Push to a branch connected to Vercel. The `BLOB_READ_WRITE_TOKEN` env var is already set by the Blob integration. Done.

## Access model

There are no user accounts. Each inspection lives at `/i/<nanoid>` where the ID is a 16-char unguessable string. Anyone with the link can read and write. URL secrecy is the credential — don't paste the URL anywhere public.

## Collaboration

Edits sync via 3-second polling. When two people edit the *same item* simultaneously, last writer wins. When they edit different items, both changes land. Items being actively typed into are not overwritten by the poll.

## Project structure

```
app/
  page.tsx                                # Landing — "Start a new inspection"
  i/[id]/page.tsx                         # Inspection editor
  api/
    inspections/route.ts                  # POST create
    inspections/[id]/route.ts             # GET, PATCH (title/address)
    inspections/[id]/items/route.ts       # POST add item
    inspections/[id]/items/[itemId]/route.ts  # PATCH, DELETE item
    photos/route.ts                       # Vercel Blob client-upload token handler
components/
  InspectionView.tsx        # Top-level client component with polling
  ItemRow.tsx               # Collapsible item with inline editing
  FilterBar.tsx             # Room + condition chips
  PhotoUpload.tsx           # Multi-image upload via @vercel/blob/client
  ShareButton.tsx           # Web Share API + clipboard fallback
  ExportButton.tsx          # PDF export modal w/ "include photos" toggle
lib/
  storage.ts                # head/put/fetch helpers for the inspection JSON
  pdf.tsx                   # @react-pdf/renderer document
  types.ts, conditions.ts
```
