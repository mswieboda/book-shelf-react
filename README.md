# Shelf

A personal reading-list app: search [Open Library](https://openlibrary.org) for books, add them to your shelf, and track what you want to read, are reading, and have finished.

> **Work in progress.** The shelf screen works on local sample data (filter, sort, change status, remove). The typed API client is in place, and the Express API is next. See [PLAN.md](PLAN.md) for the roadmap.

## Screenshots

| Web | Mobile |
|------|-------|
| <img width="812" height="436" alt="image" src="https://github.com/user-attachments/assets/fdcce16a-8153-490a-9a28-1a2c1c902767" /> | <img width="433" height="407" alt="image" src="https://github.com/user-attachments/assets/b10ed981-d608-435e-b897-b1b6f234935a" /> |


## Stack

- **Web** (`apps/web/`): React 19, TypeScript, Vite, Tailwind CSS v4, axios
- **API** (`apps/server/`, scaffolded): Node 24, Express 5, zod, pino; Postgres with Prisma planned
- **Reviews service** (`services/reviews/`, scaffolded): Rails 8 API with Grape
- **Infrastructure:** Postgres 17 in Docker Compose

## Getting started

```sh
cd apps/web
npm install
npm run dev
```

In dev, a service worker ([MSW](https://mswjs.io), in `apps/web/src/mocks/`) currently answers `/api/*` requests, so the web app runs without a backend. Milestone M3.2 replaces it with the Express server, and that folder stays for frontend tests.

For the backend, see [docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md).

To format staged code automatically on each commit, turn on the Git hook once per clone (it needs `npm install` in each app you change):

```sh
git config core.hooksPath .githooks
```

## Scripts

Run these from `apps/web/`:

- `npm run dev`: start the web app
- `npm run build`: type-check and build for production
- `npm run typecheck`: type-check only
- `npm run lint`: run ESLint
- `npm run format`: format with Prettier
- `npm run preview`: preview the production build (without `/api`)

## Docs

- [PLAN.md](PLAN.md): roadmap, design decisions and milestone checklists
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): state, data layer and folder conventions
- [docs/API.md](docs/API.md): API contract and Open Library usage
- [docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md): backend install, daily commands and troubleshooting

## License

[MIT](LICENSE)
