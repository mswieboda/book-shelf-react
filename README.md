# book-shelf

"Book Shelf" - a reading-list web app written with Vite + React 19 + TypeScript + Tailwind v4.

**Start here → [CHALLENGE.md](CHALLENGE.md)** (build "Shelf", a reading-list app, milestone by milestone, with axios and a hand-built data layer)

- [docs/PRIMER.md](docs/PRIMER.md): modern React architecture cheat sheet (state kinds, API layering, axios vs fetch, caching concepts, Context vs Zustand vs Redux, React 18/19)
- [docs/API.md](docs/API.md): the backend contract + Open Library

## Scripts

- `npm run dev`: start the React app. From M3.2 on it also needs the API: `cd server && npm run dev`, plus `docker compose up -d` from M3.4
- `npm run build`: type-check and build for production
- `npm run lint`: run ESLint
- `npm run preview`: preview the production build (no `/api` here; the proxy is only set up for dev)

## The fake backend

`src/mocks/` is a pretend server built with [MSW](https://mswjs.io). Until M3.2, a service worker answers `/api/*` requests in dev. After that, the Express server in `server/` takes over and `src/mocks/` is only used by frontend tests. App code should never import from `src/mocks/`; it talks to the backend over HTTP with axios.
