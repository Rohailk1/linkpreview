# LinkPreview

A web tool for previewing Open Graph metadata. Paste a URL, get the same card you'd see when sharing the link on social media.

**Live:** https://linkpreview-sable.vercel.app

## How it works

1. User enters a URL in the browser
2. Front-end calls `/api/preview?url=<encoded-url>`
3. The serverless function fetches the page, parses its `og:*` / Twitter Card / standard meta tags, and returns the metadata as JSON
4. The card is rendered with the title, description, image, and domain

## Project structure

```
.
├── public/             # Static front-end served at /
│   ├── index.html
│   ├── style.css
│   └── script.js
├── api/
│   └── preview.js      # Serverless function — GET /api/preview?url=...
├── package.json
└── README.md
```

## API

`GET /api/preview?url=<encoded-url>`

Returns:

```json
{
  "url": "https://example.com/",
  "title": "Example",
  "description": "Example description",
  "image": "https://example.com/og-image.png",
  "siteName": "Example"
}
```

Error responses return `{ "error": "<message>" }` with an appropriate HTTP status.

## Running locally

Requires Node.js 18+ and the Vercel CLI.

```bash
npm install
npm run dev          # runs `vercel dev`, serves on http://localhost:3000
```

## Deploying

Pushes to `main` auto-deploy to production via Vercel's GitHub integration. Manual deploys:

```bash
vercel               # preview
vercel --prod        # production
```

## Tech stack

- Vanilla HTML, CSS, JavaScript on the front-end (no framework, no build step)
- Node.js serverless function on Vercel for the proxy + parser
- [`node-html-parser`](https://www.npmjs.com/package/node-html-parser) for HTML parsing
