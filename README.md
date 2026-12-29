# Shelf

A personal reading-list app for web and Android: search [Open Library](https://openlibrary.org) for books, add them to your shelf, and track what you want to read, are reading, and have finished.

> **Work in progress.** On web and mobile, the shelf screen works on local sample data (filter, sort, change status, remove). The web app's typed API client is in place, and the Express API is next. See [PLAN.md](PLAN.md) for the roadmap.

## Screenshots

| Web | Mobile |
|------|-------|
| <img width="812" height="436" alt="image" src="https://github.com/user-attachments/assets/fdcce16a-8153-490a-9a28-1a2c1c902767" /> | <img width="433" height="407" alt="image" src="https://github.com/user-attachments/assets/b10ed981-d608-435e-b897-b1b6f234935a" /> |


## Stack

- **Web** (`apps/web/`): React 19, TypeScript, Vite, Tailwind CSS v4, axios
- **Mobile** (`apps/mobile/`, Android only): React Native 0.88 (Community CLI), TypeScript, React Navigation 7, Jest
- **API** (`apps/server/`, scaffolded): Node 24, Express 5, zod, pino; Postgres with Prisma planned
- **Reviews service** (`services/reviews/`, scaffolded): Rails 8 API with Grape
- **Infrastructure:** Postgres 17 in Docker Compose

## Getting started

Each app has its own dependencies, so run `npm install` inside the app you're working on.

### Web

```sh
cd apps/web
npm install
npm run dev
```

In dev, a service worker ([MSW](https://mswjs.io), in `apps/web/src/mocks/`) currently answers `/api/*` requests, so the web app runs without a backend. Milestone M3.2 replaces it with the Express server, and that folder stays for frontend tests.

### Mobile

You need JDK 17, the Android SDK and an emulator. [apps/mobile/README.md](apps/mobile/README.md) covers the setup and troubleshooting.

With an emulator running:

```sh
cd apps/mobile
npm install
npm start            # Metro, in its own terminal
npm run android      # build, install and launch, in another terminal
```

The mobile app doesn't call the API yet, so it also runs without a backend.

### Backend

See [docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md).

### Git hook

To format staged code automatically on each commit, turn on the Git hook once per clone (it needs `npm install` in each app you change):

```sh
git config core.hooksPath .githooks
```

## Scripts

### Web

Run these from `apps/web/`:

- `npm run dev`: start the web app
- `npm run build`: type-check and build for production
- `npm run typecheck`: type-check only
- `npm run lint`: run ESLint
- `npm run format`: format with Prettier
- `npm run preview`: preview the production build (without `/api`)

### Mobile

Run these from `apps/mobile/`:

- `npm start`: start Metro, the JavaScript bundler
- `npm run android`: build and run the app on an emulator or device
- `npm run typecheck`: type-check only
- `npm run lint`: run ESLint
- `npm run format`: format with Prettier
- `npm run fix`: format, fix lint errors and type-check
- `npm test`: run the Jest tests

## Docs

- [PLAN.md](PLAN.md): roadmap, design decisions and milestone checklists
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): state, data layer and folder conventions
- [docs/API.md](docs/API.md): API contract and Open Library usage
- [docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md): backend install, daily commands and troubleshooting
- [apps/mobile/README.md](apps/mobile/README.md): Android setup, running the app and troubleshooting

## License

[MIT](LICENSE)
