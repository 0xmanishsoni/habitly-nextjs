# Habitly

A Next.js App Router recreation of the Habitly reference website. Includes 46 static routes, local fonts and editorial images, and interactive habit-tracker, pricing and FAQ demos.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use `npm run build` to create the static website in `out/`.

## Edit

- Page sections and shared navigation are in `content/`. The route index is in `data/pages.json`.
- The interactive phone and page controls are in `app/components/`.
- Additional layout and motion rules are in `app/layout.css`.
- Forms provide local demo feedback. Store URLs are the reference template's placeholders.
