# Kishore Barman · Portfolio

Responsive, single-page React portfolio built with React and Vite. Sections are
linked with in-page anchors from the navigation and footer.

## Run locally

```sh
npm install
npm run dev
```

## Production build

```sh
npm ci
npm run build
npm run preview
```

The deployable static site is generated in `dist/`. Vercel can detect the Vite
build automatically. Netlify and Render use `npm ci && npm run build` and
publish `dist/`.

## Local certificate sync

`npm run sync:certs` reads `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` from `.env.local`. Keep these private credentials out
of browser-facing `VITE_` variables and out of source control. `.env.example`
lists the expected variable names without credentials.

## Sections

- `#top` — Home
- `#about` — About and education
- `#skills` — Skills and tools
- `#projects` — Project gallery
- `#certificates` — Certificates and recognitions
- `#contact` — Contact form and social links

The interactive shimmer call to action is adapted from Klyv Shimmer Button by Klyv-UI, found via 21st.dev, under its MIT license.
