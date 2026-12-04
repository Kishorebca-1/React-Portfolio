# Kishore Barman · Portfolio

Responsive, multi-page React portfolio built with Vite and React Router.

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

The deployable static site is generated in `dist/`. Vercel, Netlify, and Render
route fallback files are included for the client-side pages (`/about`, `/skills`,
`/work`, `/achievements`, and `/contact`). Netlify and Render use
`npm ci && npm run build` and publish `dist/`; Vercel can detect the Vite build.

## Local certificate sync

`npm run sync:certs` reads `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` from `.env.local`. Keep these private credentials out
of browser-facing `VITE_` variables and out of source control. `.env.example`
lists the expected variable names without credentials.

## Pages

- `/` — Home and selected work
- `/about` — Bio, education, and recognitions
- `/work` — Project gallery
- `/skills` — Skills and tools
- `/contact` — Email and social links

The interactive shimmer call to action is adapted from Klyv Shimmer Button by Klyv-UI, found via 21st.dev, under its MIT license.
