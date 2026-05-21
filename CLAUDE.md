# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project

Move-in Inspection — a mobile-first web app for documenting move-in condition. Walk through a unit, add items room by room with photos and notes, share a private link (anyone with the link can edit, live-syncs), and export a clean PDF.

NOTE: This branch (`claude/move-in-inspection-app-AAKKT`) hosts the Move-in Inspection app. The `main` branch contains the original LinkPreview tool — different app entirely. Eventually this branch should move to its own repo (`move-in-inspection`).

## Tech stack

- Next.js 14 (App Router, TypeScript) on Vercel
- Supabase (Postgres + Storage + Realtime) — no auth, URL is the credential
- Tailwind CSS
- `@react-pdf/renderer` for client-side PDF export

## Design goals

- Apple Notes-simple, Notion-clean visual language
- Generous whitespace, single accent dot per condition (good/fair/poor/damaged)
- Mobile-first, thumb-friendly buttons
- Clear error states

## Conventions

- API routes under `app/api/...`, thin wrappers over Supabase
- Optimistic updates on the client; realtime channel reconciles
- Inspection IDs are 16-char `nanoid`; item IDs same
- Never log or leak inspection IDs in shared output

## Run locally

```bash
cp .env.local.example .env.local   # fill in NEXT_PUBLIC_SUPABASE_*
npm install
npm run dev
```
