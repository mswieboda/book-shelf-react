# Shelf: project plan

Shelf is a personal reading list: search [Open Library](https://openlibrary.org) for books, add them to a shelf, and track what's queued, in progress and finished.

This is the working plan: scope, architecture decisions, and a checklist per milestone. Checked items are done.

```
┌──────────────────────────────────────────────────────────┐
│  📚 Shelf            [ My shelf ]  [ Search ]       ☀/🌙  │
├──────────────────────────────────────────────────────────┤
│  All (4) │ Want (1) │ Reading (2) │ Done (1)   Sort: [▾]  │
│                                                          │
│  ┌──────┐ Project Hail Mary          [Reading ▾]  [🗑]   │
│  │cover │ Andy Weir · 2021                               │
│  └──────┘                                                │
│  ┌──────┐ Dune                       [Done ▾]     [🗑]   │
│  │cover │ Frank Herbert · 1965   ★★★★★                   │
│  └──────┘                                                │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  Search: [ hobbit_______ ]                               │
│  ┌──────┐ The Hobbit · J.R.R. Tolkien · 1937  [+ Add]     │
│  ┌──────┐ Dune · Frank Herbert · 1965         ✓ On shelf  │
└──────────────────────────────────────────────────────────┘
```

**Related docs**
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): state, data layer and folder conventions
- [`docs/API.md`](docs/API.md): the API contract
- [`docs/BACKEND_SETUP.md`](docs/BACKEND_SETUP.md): backend install and day-to-day commands
- [`plan/component-tree.md`](plan/component-tree.md): component tree and state ownership

## Roadmap

| Milestone | Scope | Status |
|---|---|---|
| **Part 1: Web app** | | |
| M0 | Orientation and component tree | Done |
| M1 | Shelf UI on local data | Done |
| M2 | HTTP client and API layer | Done |
| M3 | Express API, live data, Postgres | Planned (after R1) |
| M4 | Open Library search | Planned |
| M5 | Query cache | Planned |
| M6 | Mutations and optimistic UI | Planned |
| M7 | Routing and URL state | Planned |
| M8 | Theme and shelf preferences | Planned |
| M9 | Error boundaries and code splitting | Planned |
| M10 | Frontend test coverage | Planned |
| **Part 2: Backend services** | | |
| B0 | Postgres and server scaffold | Mostly done |
| B3 | API tests | Planned |
| B4 | Reviews service (Rails + Grape) | Scaffolded |
| B5 | Extract reviews; Node becomes the gateway | Planned |
| B6 | GraphQL | Planned |
| B7 | Full Docker Compose stack | Planned |
| **Part 3: Mobile app** | | |
| R0 | Android scaffold | Done |
| R1 | Shelf screen on local data | **Next** |
| R2 | Live data | Planned |

B1 and B2 were folded into M3.

**Current order:** R0 → R1 → M3.1 → M3.2 → M3.3 → R2 → M3.4 → M4 onwards.

## Architecture conventions

1. **Small, purpose-built data layer.** The app talks to the backend with axios through its own API layer, cache, request sharing, invalidation and optimistic updates, rather than a data-fetching library. It keeps dependencies light and the caching behavior explicit. TanStack Query is the reference point, and a possible replacement if requirements outgrow it.
2. **Components never import axios.** Components call hooks, hooks call API functions, and API functions use an HTTP client ([details](docs/ARCHITECTURE.md#2-getting-data-from-a-server-the-layers)).
3. **App code never imports from `src/mocks/`.** The mock backend is reachable only over HTTP. After M3.2, only tests use it.
4. **Every piece of state has one home:** server cache, URL, local, shared client or form. Anything that can be derived is computed during render.
5. **Commits are prefixed with their milestone**, e.g. `M3.3: fetch shelf with useEffect`.
6. **Tests arrive with the feature**, starting in R0 on mobile and M3.3 on web. M10 fills the gaps.

**Paths:** in Part 1, `src/`, `public/` and `vite.config.ts` are relative to `apps/web/`. Other paths are relative to the repo root.

---

# Part 1: Web app

## Milestone 0: Orientation

- [x] App runs locally, with a mock backend (MSW) serving `/api/shelf` and 4 seeded books.
- [x] Review the Open Library search response shape.
- [x] Document the component tree for both screens and label each piece of state with its kind (server / URL / local / shared client / form). See [`plan/component-tree.md`](plan/component-tree.md).

---

## Milestone 1: Shelf UI on local data

The shelf screen, rendered from `src/app/shelf/fixtures.ts`.

- [x] `ShelfBook` and `ReadingStatus` types in `src/app/shelf/types.ts`.
- [x] Components: `ShelfPage` → `FilterBar` + `ShelfList` → `ShelfItem`, with a `Cover` that handles a missing cover.
- [x] Filter tabs (All / Want / Reading / Done) with counts.
- [x] Sort dropdown (newest added, title A–Z).
- [x] Status `<select>` and remove button on each book.
- [x] Empty state when a filter has no books.
- [x] Settle on the default filter.

**Design notes**
- `books`, the filter and the sort live in `ShelfPage`. The visible list and the counts are derived during render, so they can't drift out of sync.
- Updates are immutable (`map` / `filter`). `Array.prototype.sort` mutates in place, so sort a copy.
- List keys are book ids, not indexes, so row state follows the right book when one is removed.

---

## Milestone 2: HTTP client and API layer

- [x] `src/lib/http.ts`: a `createHttpClient` factory with shared interceptors, and a `serverApi` instance for `/api`.
- [x] Response interceptor that normalizes every failure into `ApiError` (`message`, `status`, and a `code` of `TIMEOUT`, `NETWORK`, `CANCELED`, `HTTP` or `UNKNOWN`), using the server's `{ error }` message when there is one.
- [x] Request and response logging in dev.
- [x] `src/app/shelf/api.ts`: typed `getShelf`, `getBook`, `addBook`, `updateBook` and `removeBook`. Each returns data rather than an axios response, and accepts an optional `signal`.
- [x] A separate `searchApi` instance for Open Library in `src/app/search/api.ts`.
- [x] Expose `shelfApi` on `window` in dev, for checking calls from the console.

**Design notes**
- Nothing outside `src/lib/` needs to know what an `AxiosError` looks like, so the HTTP library can change without touching the UI.
- `CANCELED` stays distinct because a canceled request is expected behavior, not an error to show.

---

## Milestone 3: Express API, live data and Postgres

Replace the browser mock with a real Express server, then fetch from it in React.

| Step | Scope |
|---|---|
| **M3.1** | Express API with books held in memory |
| **M3.2** | Point the frontend at it and remove MSW from the browser |
| **M3.3** | Fetch in React with `useShelf` |
| **M3.4** | Replace the in-memory data with Postgres + Prisma |

```
Now:   ShelfPage → fixtures.ts
M3.3:  ShelfPage → useShelf → getShelf() → axios → Vite proxy → Express → in-memory array
M3.4:  the same, but                                            Express → Prisma → Postgres
```

The database comes last on purpose: the frontend can't tell where Express keeps its data, so M3.4 should need **no React changes**.

### M3.1: Express API, in memory

Implement every endpoint in [`docs/API.md`](docs/API.md) in `apps/server/`, following the [backend conventions](#backend-conventions). Start with one endpoint end to end, then add the rest.

**First endpoint**
- [ ] `ShelfBook` type matching `docs/API.md`, and the same 4 seed books as the mock. Values can be copied from `src/mocks/db.ts`, but not imported across packages.
- [ ] Layers for `GET /api/shelf`: `routes/shelf.ts` → `handlers/shelf.ts` → `services/shelfService.ts` → `repositories/shelfRepo.ts`. The repository is an **interface** with an in-memory implementation and `async` methods, because M3.4 swaps it.
- [ ] `GET /api/shelf` returns books newest first, and `?status=reading` filters them.

**Shared plumbing**
- [ ] Domain errors (`AppError`, or `NotFoundError` / `ConflictError`) thrown by services and turned into HTTP by one error-handling middleware. Every error response is `{ error: string }`, including unknown routes (404) and crashes (500, without stack traces).
- [ ] zod validation on query strings and bodies (`status` is a `ReadingStatus`, `rating` is 1–5 or null, `notes` ≤ 1000). Bad input → `400 { error }`.
- [ ] Async errors flow through Express 5's promise handling to the error middleware, with no try/catch in handlers.

**Remaining endpoints**
- [ ] `GET /api/shelf/:id` (`404` if missing)
- [ ] `POST /api/shelf` (`201`; `400` for missing fields; `409` if the `workKey` is already on the shelf)
- [ ] `PATCH /api/shelf/:id` (`400`, `404`)
- [ ] `DELETE /api/shelf/:id` (`204` with an empty body, `404`)
- [ ] `POST /api/_reset` restores the seed data. Registered only outside production.

**Operations**
- [ ] Request logging with `pino-http`, plus a request id (reuse an incoming `X-Request-Id` or generate one, and return it in the response).
- [ ] Dev-only network simulation through `MOCK_LATENCY` (ms to wait) and `MOCK_FAIL_RATE` (0 to 1, the chance of a `500`). Both default to 0 and apply to `/api/shelf` but not `/api/_reset`. Add both to `apps/server/.env.example`.

**Verification**

```sh
curl -i localhost:4000/api/shelf                    # 200, 4 books
curl -i 'localhost:4000/api/shelf?status=reading'   # 200, 2 books
curl -i 'localhost:4000/api/shelf?status=nope'      # 400 { "error": ... }
curl -i localhost:4000/api/shelf/bad-id             # 404 { "error": ... }
curl -i localhost:4000/api/nope                     # 404 { "error": ... }, not HTML
curl -i -X POST localhost:4000/api/shelf -H 'Content-Type: application/json' \
  -d '{"workKey":"/works/OL893414W","title":"Dune"}'  # 409
```

Until M3.4, data resets whenever the server restarts, including on every save under `tsx watch`.

**Design notes**
- Keeping `req` / `res` out of services lets GraphQL (B6) reuse them.
- Middleware order: routes, then a catch-all 404 with no path, then the error handler. Express recognizes an error handler by its four parameters, so `next` stays even if unused.
- Express 5 specifics: rejected promises go to `next(err)` automatically (Express 4 needed wrappers), wildcard routes need a name (`/*splat`), and `req.query` is a read-only getter, so parsed values belong somewhere like `res.locals`.

### M3.2: Switch the frontend to the real API

- [ ] Vite proxy in `vite.config.ts`: `server: { proxy: { '/api': 'http://localhost:4000' } }`. The axios `baseURL` stays `/api`.
- [ ] Remove MSW from the running app: `enableMocking` in `main.tsx`, `src/mocks/browser.ts`, `public/mockServiceWorker.js`, and the `msw.workerDirectory` block in `apps/web/package.json`.
- [ ] Keep the `msw` package and `src/mocks/{handlers,db,config,node}.ts` for frontend tests (from M3.3), so they won't need a running server or database.
- [ ] Unregister the old service worker (DevTools → Application → Service workers → **Unregister**, then hard reload).
- [ ] Verify with both servers running: `await shelfApi.getShelf()` in the console returns 4 books, the Network tab no longer says "(from service worker)", and the request shows up in the Express logs.
- [ ] Verify which `ApiError` code the UI gets when Express is stopped and the proxy can't connect.

The proxy keeps browser requests same-origin, so the API needs no CORS setup in dev. The page itself still shows fixtures until M3.3.

### M3.3: Live data in the shelf UI

**Show the list**
- [ ] `useShelf()` in `src/app/shelf/useShelf.ts`, holding `data`, `error` and `isLoading`, and calling `getShelf()` in an effect.
- [ ] Use it in `ShelfPage` and delete `fixtures.ts`. The hook also returns `setData`, since status and remove handlers still update local state.
- [ ] Render loading, error, empty and list states. The empty message must not flash while loading.

**Filter on the server**
- [ ] `useShelf(filter)` sends `?status=` and refetches when the filter changes. Decide where the UI's `'all'` becomes `undefined`. Sorting stays on the client.
- [ ] Tab counts come from a second, unfiltered `useShelf('all')` call. It's an extra request that the M5 cache removes.

**Make it robust**
- [ ] Abort outdated requests in the effect cleanup, and ignore `CANCELED` errors.
- [ ] Expose `refetch` and connect it to a **Retry** button in the error state.
- [ ] Verify against a slow, unreliable server: `MOCK_LATENCY=2000 MOCK_FAIL_RATE=0.3 npm run dev` in `apps/server/`.

**Test it**

Adds `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event` and `@testing-library/jest-dom`.

- [ ] Vitest config in `vite.config.ts` (`environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']`), and a `test` script.
- [ ] `src/test/setup.ts`: start, reset and close the MSW server from `src/mocks/node.ts`. After each test, clear `localStorage` and restore the seed data through `/api/_reset`.
- [ ] Unit tests for `src/app/shelf/util.ts`, including that inputs aren't mutated.
- [ ] `useShelf`: loading, success and error states, and refetching when the filter changes.

**Known limitation:** status changes and removals are local only until M6, so they revert on a tab switch and the counts don't follow them.

**Done when:** nothing imports `fixtures.ts`, each tab sends its own request, all four states display properly, fast tab switching never shows the wrong books, and the tests pass.

<details><summary>Implementation notes: hook outline</summary>

```ts
useEffect(() => {
  const controller = new AbortController()
  setIsLoading(true)
  setError(null)
  getShelf(status, { signal: controller.signal })
    .then(setData)
    .catch((e: ApiError) => { if (e.code !== 'CANCELED') setError(e) })
    .finally(() => { if (!controller.signal.aborted) setIsLoading(false) })
  return () => controller.abort()
}, [status, reloadCount])
```

`refetch` can increment a `reloadCount` state value that's in the dependency list. In dev, StrictMode runs the effect twice, so two requests on load are expected.
</details>

### M3.4: Postgres + Prisma, and soft delete

Install steps are in [`docs/BACKEND_SETUP.md` section 3.4](docs/BACKEND_SETUP.md#34-prisma-m34).

**Database**
- [ ] `ShelfBook` in `schema.prisma`: uuid id, unique `workKey`, `title`, `author`, nullable `coverId` and `publishYear`, a `status` enum, nullable `rating`, `notes`, `addedAt`, `updatedAt`, and nullable `archivedAt`.
- [ ] Initial migration, plus a seed script with the same 4 books that `_reset` reuses.

**Repository swap**
- [ ] Prisma implementation of the repository interface, with no handler or service changes. The in-memory version stays for unit tests in B3.
- [ ] Map Prisma errors to domain errors in the repository: unique violation (`P2002`) → `ConflictError` (409), record not found (`P2025`) → `NotFoundError` (404).

**Soft delete**
- [ ] `DELETE /api/shelf/:id` sets `archivedAt` and returns `204`. Every read filters out archived rows (`GET` of an archived id → `404`).
- [ ] Restore on re-add: `POST` with the `workKey` of an *archived* row un-archives it and returns `201` with the **same id**. An *active* match is still `409`. Decide and document what happens to `status` and `addedAt`.
- [ ] Document the restore behavior in `docs/API.md`.

**Verification**
- [ ] The M3.1 `curl` checks give the same results.
- [ ] A `PATCH` survives an Express restart.
- [ ] `DELETE` then `POST` returns the same id.
- [ ] The app works with no changes under `apps/web/src/` (from the repo root: `git diff --stat -- apps/web/src`).

**Design notes**
- "Check, then insert" has a race: two simultaneous `POST`s can both pass the check. The unique constraint is the source of truth, and its error is translated.
- Restore reuses the archived row, so a plain `@unique` on `workKey` is enough, with no partial index.
- Soft delete has a cost: every query needs the filter, and permanently erasing data needs a separate path.
- One `PrismaClient` per process, for connection pooling.

---

## Milestone 4: Open Library search

Add a Search section, either above the shelf or behind a simple toggle until routing arrives in M7.

- [ ] `searchBooks(query, { signal })` calls `/search.json` and maps the response into a `SearchResult` type (`workKey`, `title`, `author`, `coverId`, `publishYear`). Nothing outside `src/app/search/api.ts` knows about `author_name` or `cover_i`.
- [ ] Controlled search input.
- [ ] Generic `useDebouncedValue(value, delayMs)` hook in `src/hooks/`. Search fires about 400ms after typing stops, for 2+ characters.
- [ ] `useSearch(query)` hook, using the same effect and abort pattern as `useShelf` until M5 unifies them.
- [ ] **+ Add** on each result calls `addBook()`, is disabled while in flight, and shows a clear message on `409`.
- [ ] Books already on the shelf show "✓ On shelf" instead of the button.
- [ ] Test `useDebouncedValue` with fake timers and `renderHook`, and the Open Library response mapping.
- [ ] Carried over from M2: make `ShelfBook.publishYear` and `AddShelfBook.publishYear` `number | null`, and handle a missing year in sorting and display.

**Known limitations going into M5 and M6**
1. Loading, error and abort logic is duplicated across two hooks.
2. "✓ On shelf" needs shelf data that another component already fetched.
3. The shelf list is stale after **+ Add** until a refresh.
4. Switching tabs refetches every time, with a spinner.
5. StrictMode sends every request twice in dev.

<details><summary>Implementation notes: useDebouncedValue</summary>

```ts
const [debounced, setDebounced] = useState(value)
useEffect(() => {
  const t = setTimeout(() => setDebounced(value), delayMs)
  return () => clearTimeout(t)
}, [value, delayMs])
return debounced
```
</details>

---

## Milestone 5: Query cache

A small query cache and one generic hook, replacing the fetching logic in `useShelf` and `useSearch`. Target size is about 80–120 lines. Background: [architecture, section 4](docs/ARCHITECTURE.md#4-the-data-layer).

- [ ] `src/lib/queryCache.ts`: a module-level store.
  - [ ] Entries keyed by a **query key** (an array like `['shelf', 'list', { status }]`, serialized for the `Map`).
  - [ ] Each entry holds `data`, `error`, `status`, `fetchedAt` and the in-flight promise.
  - [ ] `fetch(key, fn, { staleTime })` returns fresh cached data, shares an in-flight request for the same key, and otherwise calls `fn` and stores the result.
  - [ ] `subscribe(key, listener)` and `getSnapshot(key)`, so React can re-render when an entry changes.
  - [ ] `setData(key, updater)`, `invalidate(keyPrefix)` (marks matches stale and refetches the ones on screen) and `clear()`.
- [ ] `src/hooks/useApiQuery.ts`: `useApiQuery(key, fn, { staleTime?, enabled? })` → `{ data, error, isLoading, isFetching, refetch }`.
  - `isLoading`: no data yet and a request is running (spinner).
  - `isFetching`: any request is running, including a background refresh (subtle indicator).
- [ ] `useShelf` and `useSearch` become thin wrappers over `useApiQuery`.
- [ ] Query key factory in `src/app/shelf/queries.ts`: `shelfKeys.all`, `.lists()`, `.list(status)`, `.detail(id)`.
- [ ] "✓ On shelf" reads the same cached shelf query, with no duplicate request, including under StrictMode.
- [ ] A successful **+ Add** invalidates `shelfKeys.all`, and the shelf updates without a refresh.
- [ ] Visited tabs show instantly within `staleTime`.
- [ ] `queryCache` tests: two simultaneous fetches for the same key call `fn` once, fresh data is reused within `staleTime`, and `invalidate` refetches by prefix. Clear `queryCache` after each test in `src/test/setup.ts`.

**Design notes**
- **No aborting in the cache layer.** Several components can share one request, so aborting when one unmounts would break the others. Results are stored per key, so a late `want` response can't overwrite the `reading` tab.
- **Known limits:** memory growth without eviction, and pagination. Both are in the backlog.

**Open question:** `queryCache` is module-level, so it leaks between tests unless cleared. Creating it per app and providing it through Context would remove that.

<details><summary>Implementation notes: subscribing React to the cache</summary>

`useSyncExternalStore(subscribe, getSnapshot)` needs `getSnapshot` to return the **same object reference** when nothing changed. Replace entries immutably (`map.set(k, { ...old, data })`), or the component re-renders forever.

```ts
const hash = JSON.stringify(key)
const entry = useSyncExternalStore(
  (onChange) => queryCache.subscribe(hash, onChange),
  () => queryCache.getSnapshot(hash),
)
```
</details>

<details><summary>Implementation notes: key and function identity</summary>

`useApiQuery(['shelf', 'list', { status }], () => getShelf(status))` creates a new array and function every render, so neither can go in a dependency list. Depend on the serialized key, and read the latest `fn` through a ref or `useEffectEvent`.
</details>

<details><summary>Implementation notes: invalidating by prefix</summary>

Keep the original key array next to each entry and match element by element: `['shelf']` matches `['shelf', 'list', {…}]` and `['shelf', 'detail', 'abc']`. Entries with subscribers refetch immediately; the rest are marked stale and refetch on next use.
</details>

---

## Milestone 6: Mutations and optimistic UI

- [ ] `src/hooks/useApiMutation.ts`: `useApiMutation(mutationFn, { onMutate?, onSuccess?, onError?, onSettled? })` → `{ mutate, mutateAsync, isPending, error, variables, reset }`. `onMutate` can return a context value that `onError` uses for rollback.
- [ ] **Status changes are optimistic:** snapshot the affected lists and write the new status in `onMutate`, restore the snapshot and show an error in `onError`, invalidate in `onSettled`.
- [ ] **Removal is pessimistic:** fade the book while pending, and let invalidation remove it once the server confirms.
- [ ] Compare the two refresh strategies, invalidate-and-refetch vs. writing the `PATCH` response into the cache, and record the choice.
- [ ] Feature hooks `useUpdateBook()`, `useRemoveBook()` and `useAddBook()`, so components don't know about cache keys.
- [ ] Verify with `MOCK_FAIL_RATE=0.5` that the UI always ends up matching the server.
- [ ] Test that an optimistic status change rolls back when `PATCH` fails.

**Open questions**
- **Filtered lists:** when a book moves from "Reading" to "Done", which cached lists update, and does it leave the current tab at once? The alternative is to fetch the whole shelf once and filter on the client.
- **Refetch overwriting an optimistic value:** a background refetch that started before the `PATCH` can finish after the optimistic write. Either ignore results for entries written since that fetch started, or let `onSettled` correct the flicker.

---

## Milestone 7: Routing and URL state

Adds `react-router`.

- [ ] Routes: `/` → redirect to `/shelf`; `/shelf`; `/shelf/:id`; `/search`; `*` → Not Found.
- [ ] Layout route with the header, nav (`NavLink` with active styling) and an `<Outlet />`.
- [ ] Filter, sort and search query move into the URL: `/shelf?status=reading&sort=title` and `/search?q=hobbit`. Refresh, back/forward and shared links all work.
- [ ] Detail page at `/shelf/:id` with a `useBook(id)` query and a proper not-found state for a 404.
- [ ] Notes and rating form on the detail page, using a React 19 form action and `useActionState`. It shows server validation errors, and a `SubmitButton` reads its pending state from `useFormStatus()`.
- [ ] Optional: seed the detail page from the list cache so it opens instantly (an `initialData` option on `useApiQuery`).

<details><summary>Implementation notes: useActionState with a mutation</summary>

```tsx
const update = useUpdateBook()
const [state, formAction, isPending] = useActionState(
  async (_prev: { error?: string } | null, formData: FormData) => {
    try {
      await update.mutateAsync({ id, patch: { notes: String(formData.get('notes')), /* rating */ } })
      return null
    } catch (e) {
      return { error: e instanceof ApiError ? e.message : 'Something went wrong' }
    }
  },
  null,
)
// <form action={formAction}> <textarea name="notes" defaultValue={book.notes} /> …
```

React resets uncontrolled fields after a successful action. Write the `PATCH` response into the cache in `onSuccess`, so `defaultValue` is already current, or the textarea flashes back to the old text.
</details>

---

## Milestone 8: Theme and shelf preferences

- [ ] **Theme (Context):** `ThemeProvider` and `useTheme()` with `'light' | 'dark' | 'system'`, persisted to `localStorage`, with a header toggle. `useTheme()` throws a helpful error outside the provider. For class-based dark mode in Tailwind v4, add `@custom-variant dark (&:where(.dark, .dark *));` to `index.css` and toggle `.dark` on `<html>`.
- [ ] **Shelf UI store (Zustand):** a persisted `view: 'grid' | 'list'` preference and multi-select (`selectedIds`), with a floating "N selected: Mark done · Remove" bar. Components read slices through selectors.
- [ ] The store holds ids only. Book data stays in the query cache.
- [ ] Clear the selection when the filter changes or after a bulk action.

**Design note:** theme changes rarely and is read everywhere, which suits Context. Selection changes often and has many consumers, so it benefits from a selector-based store ([architecture, section 5](docs/ARCHITECTURE.md#5-client-state-usestate--context--zustand--redux)).

---

## Milestone 9: Error boundaries and code splitting

Adds `react-error-boundary`.

- [ ] `ErrorBoundary` around the routed content, inside the layout so the nav survives a crash, with a "Try again" button. `resetKeys={[location.pathname]}` clears the error on navigation.
- [ ] Verify the boundary with a temporary deliberate error.
- [ ] `throwOnError` option on `useApiQuery` that rethrows during render, because boundaries don't catch async errors. Use it on the detail page for 5xx errors and keep the 404 state.
- [ ] Lazy-load the search route with `React.lazy` and `<Suspense>`, and confirm the separate chunk.
- [ ] Audit loading, empty and error states on every screen with `MOCK_FAIL_RATE=0.3`.

---

## Milestone 10: Frontend test coverage

The setup and the first tests arrive in M3.3, and M4–M6 add their own. This milestone covers full user flows and fills the gaps.

Tests run against the MSW `server` from `src/mocks/node.ts`, so they don't need Express or Postgres, and the real axios layer is exercised. The trade-off is that the handlers must stay in line with `docs/API.md`, and they don't cover restore-on-re-add from M3.4.

- [ ] `src/test/render.tsx`: `renderWithProviders(ui, { route })` with a `MemoryRouter` and the theme provider.
- [ ] User flows, querying by role and label:
  - [ ] The shelf shows the 4 seeded books.
  - [ ] The "Reading" tab shows only reading books and sets `?status=reading`.
  - [ ] The error state appears when the API fails, and **Retry** recovers.
  - [ ] Searching for a book and adding it shows it on the shelf.
- [ ] Review what earlier milestones left untested, and cover what matters.

---

## Backlog: web app

- **TanStack Query evaluation:** replace the data layer in a branch, and compare features (devtools, retries, garbage collection, infinite queries) and maintenance cost.
- **Drop axios:** reimplement `lib/http.ts` on `fetch` behind the same public API.
- **Retry with backoff** for 5xx and network errors, never 4xx.
- **Auth refresh:** on a `401`, refresh the token once, queue concurrent requests, then replay them.
- **Refetch on window focus**, and **cache eviction** for entries with no subscribers.
- **Runtime validation:** parse Open Library and `/api` responses with zod, and infer the types from the schemas.
- **Pagination** or "load more" for search, including how pages are keyed in the cache.
- **React Compiler:** enable it and remove hand-written memoization.
- **Redux Toolkit comparison:** port the Zustand store in a branch and compare.
- **Accessibility pass:** keyboard-only use, focus management after a removal, `aria-live` for errors.
- **Architecture review:** compare the final state ownership with [`plan/component-tree.md`](plan/component-tree.md) and update it.

---

# Part 2: Backend services

M3 delivers a Node monolith. Part 2 adds tests, then splits it: **monolith first, then extract a service.**

1. **Node + Express** implements [`docs/API.md`](docs/API.md) on Postgres (M3).
2. The reviews domain (`rating` + `notes`) moves to a **Ruby service**, Rails API mode with Grape mounted inside, with its own database.
3. Node becomes the **gateway (BFF)**: the browser only talks to Node, and Node calls Ruby.
4. Node gains a **GraphQL** endpoint next to REST.
5. **Docker Compose** runs it all.

```
 Browser (React, :5173)
   │  /api/*  (Vite proxy)          /graphql
   ▼                                   ▼
 ┌─────────────────────────────────────────┐
 │  shelf-api  Node 24 · Express 5 · TS    │  :4000   ← the only public entry point
 │  routes → handlers → services → repos   │
 │  Prisma ──────────► Postgres db "shelf" │
 │  reviewsClient (axios) ─┐               │
 └─────────────────────────┼───────────────┘
                           ▼  internal HTTP, snake_case, /v1
 ┌─────────────────────────────────────────┐
 │  reviews  Ruby 3.4 · Rails 8 API · Grape│  :4001
 │  ActiveRecord ──► Postgres "reviews_*"  │
 └─────────────────────────────────────────┘
```

## Design decisions

| Decision | Choice | Why |
|---|---|---|
| Approach | Monolith first, then extract | The API contract settles before a network boundary is added |
| Node stack | Express 5 + TypeScript, zod, pino, Prisma, Vitest + supertest | Mature, widely used, and typed end to end |
| Ruby stack | Rails 8 API mode + Grape 4.x + grape-entity, RSpec | Rails handles the infrastructure (ActiveRecord, migrations, config, test env); Grape handles the endpoints (params DSL, versioning, entities) |
| Data | Postgres, **one database per service** | Services own their data and only reach each other's through APIs |
| Topology | Node is the gateway; Ruby is internal only | The frontend contract never changes |
| Remove a book | **Soft delete** (`archived_at`); re-adding the same `workKey` restores the row with its **same id** | Notes and rating come back on re-add, and a remove never has to call Ruby |
| Ruby is down | **Reads degrade** (`rating: null`, `notes: ""`); **writes fail** | A list without ratings is better than no list, but a silently lost write is not acceptable |
| Gateway → Ruby | axios, with its own instance | Same client pattern as the frontend |

## Backend conventions

1. **`docs/API.md` is the contract.** The React app should not need changes in Part 2.
2. **Layers in Node:** route → handler (HTTP only) → service (business rules) → repository (database). Handlers never touch Prisma, and services never touch `req` / `res`.
3. **The browser never calls Ruby.** Only Node knows its URL.

**Sequencing:** B3 onwards can start any time after M3, since the frontend depends only on the contract. The current plan is after M7.

**Repo layout**
```
apps/web/            React app: its own package.json, Vite and TypeScript config
apps/server/         Node gateway: its own package.json, tsconfig and prisma/
apps/mobile/         React Native Android app (from R0)
services/reviews/    Rails API + Grape
docker/              Postgres init script
docker-compose.yml
```

---

## Milestone B0: Postgres and server scaffold

- [ ] Document which service owns each `ShelfBook` field after the extraction.
- [x] Install the toolchain and pin Node and Ruby ([setup guide, section 1](docs/BACKEND_SETUP.md#1-one-time-machine-setup-any-time)).
- [x] `docker-compose.yml` with Postgres 17, a named volume, a healthcheck, and an init script that creates `shelf` and `shelf_test`.
- [x] Confirm both databases exist.
- [x] Scaffold `apps/server/`: TypeScript, `tsx` for dev, and Express 5 with `GET /healthz`.

**Design note:** separate databases, rather than schemas in a shared one, keep migrations, credentials and scaling independent per service.

---

## Milestones B1 and B2: moved to M3

- **B1 (Express REST API)** is now M3.1 and M3.2.
- **B2 (Postgres + Prisma, soft delete)** is now M3.4.

---

## Milestone B3: API tests

- [ ] Vitest + `supertest` in `apps/server/`, with `app` exported separately from `listen` so tests don't open a port.
- [ ] A `shelf_test` database configured through a test env file, and reset between tests.
- [ ] Contract tests, one `describe` per endpoint: the happy path, `400`, `404`, `409`, the `{ error }` shape, and remove → re-add restoring the same id.
- [ ] A service unit test using the in-memory repository.

**Design note:** contract tests run against real Postgres, because constraints and error mapping are part of the behavior. The in-memory repository is for business rules in isolation.

---

## Milestone B4: Reviews service (Rails API + Grape)

Built standalone first. Node doesn't call it until B5.

- [x] Generate the app ([setup guide, section 4](docs/BACKEND_SETUP.md#4-rails--grape-reviews-service-b4)): API mode, Postgres, RSpec, port **4001**.
- [ ] `Review` model: `shelf_book_id` (uuid, **unique**, no foreign key because the shelf lives in another database), `rating` (1–5 or null), `notes` (≤ 1000, default `""`), timestamps. Validations in the model **and** constraints in the migration.
- [ ] Grape mounted in `config/routes.rb`, versioned under `/v1`:
  - `GET /v1/reviews?shelf_book_ids[]=…`: batch lookup (returns only the ones that exist)
  - `GET /v1/reviews/:shelf_book_id` → `200` or `404`
  - `PUT /v1/reviews/:shelf_book_id`: idempotent upsert that returns the review
  - `DELETE /v1/reviews/:shelf_book_id` → `204` (admin/cleanup only)
- [ ] Grape `params` for coercion and validation, grape-entity for the response shape, and `rescue_from` so every error is `{ "error": "…" }` (validation → 400, `RecordNotFound` → 404, anything else → 500).
- [ ] snake_case JSON. Node maps it.
- [ ] RSpec request specs, with a FactoryBot review factory.

**Design notes**
- **`PUT`, not `POST`:** each book has exactly one review at a known address, so an upsert is safe to retry from the gateway. A `POST` retried after a timeout could create duplicates.
- **Zeitwerk:** every folder under `app/` is an autoload root, so `app/api/v1/reviews.rb` must define `V1::Reviews`, not `API::V1::Reviews`. To keep an `API` namespace, nest it (`app/api/api/v1/…`) and add an acronym inflection. `bin/rails zeitwerk:check` verifies it.

---

## Milestone B5: Extract reviews; Node becomes the gateway

Move reviews out of the monolith without the frontend noticing.

- [ ] `reviewsClient` in `apps/server/src/clients/reviews.ts`: base URL from env, a timeout around 2s, normalized errors, snake_case ↔ camelCase mapping at this boundary only, and `X-Request-Id` forwarding.
- [ ] Retries for idempotent calls only (`GET`, `PUT`, `DELETE`): one or two with a short backoff, on network errors and 5xx, never 4xx.
- [ ] Compose responses so `docs/API.md` stays the same:
  - `GET /api/shelf`: fetch the books, then **one batch call** for their reviews, and merge.
  - `GET /api/shelf/:id`: book + single review.
  - `PATCH /api/shelf/:id`: `status` goes to Postgres; `rating` / `notes` go to Ruby via `PUT`. Ruby's `400 { error }` passes through.
- [ ] Failure policy: if Ruby is down or times out, reads return `rating: null, notes: ""` and log a warning; writes that touch rating or notes fail with `502`/`503 { error }`.
- [ ] Data migration: a re-runnable backfill script copies existing `rating` / `notes` into Ruby through its `PUT`, then a Prisma migration drops those columns.
- [ ] Node tests that mock Ruby at the network level with MSW: merge, degrade-on-read and fail-on-write.
- [ ] End-to-end check with all three pieces running, then with Rails stopped: the shelf still loads.

**Design notes**
- Soft delete avoids a distributed write: archiving a book leaves its review in place, so there's no cross-service delete or orphan cleanup, and re-adding restores the notes.
- Every shelf read now depends on a second service. If latency becomes a problem, the options are parallel calls, caching, or keeping a copy of the data where it's read.

**Open question: partial writes.** `{ status: 'done', rating: 5 }` writes to two databases with no shared transaction. Options: (1) call Ruby first, since it's more likely to fail, then Postgres; (2) revert the status on failure; (3) return an error saying which part failed.

---

## Milestone B6: GraphQL on the gateway

GraphQL sits next to REST in Node and calls the **same services**.

- [ ] Apollo Server at `/graphql`, using the integration package for Express 5.
- [ ] Schema-first SDL: `type ShelfBook { id, workKey, title, author, coverId, publishYear, status, addedAt, updatedAt, review: Review }`, `type Review { rating, notes }`, `enum ReadingStatus`.
  - Queries: `shelf(status: ReadingStatus): [ShelfBook!]!`, `book(id: ID!): ShelfBook`
  - Mutations: `addBook`, `updateBook`, `removeBook`
- [ ] Resolvers call services, never Prisma directly.
- [ ] `ShelfBook.review` is a field resolver backed by DataLoader, so a shelf query makes **one** batch call to Ruby.
- [ ] Domain errors map to `extensions.code` (`NOT_FOUND`, `BAD_USER_INPUT`, …). If Ruby is down, `review` is `null` with an entry in `errors[]`, and the rest of the data still returns.
- [ ] Optional: resolver types from `graphql-codegen`.
- [ ] Check queries in Apollo Sandbox, and cover a couple with supertest.

**Design notes**
- DataLoader caches as well as batches, so loaders are created **per request**. A shared one would leak data between users and never see updates.
- Before any public exposure, add depth or complexity limits, or persisted queries.

---

## Milestone B7: Full Docker Compose stack

- [ ] `apps/server/Dockerfile`: multi-stage build with a slim runtime, `.dockerignore`, non-root user, and `prisma migrate deploy` on start.
- [ ] `services/reviews/Dockerfile`: review the Rails-generated one, which is production-oriented, and run `db:prepare` on start.
- [ ] Both services in `docker-compose.yml`, with `depends_on` using `condition: service_healthy`, configuration through env vars (`DATABASE_URL`, `REVIEWS_URL=http://reviews:4001`), and healthchecks (`/healthz` and Rails' `/up`).
- [ ] `docker compose up --build` starts the whole backend. Vite stays on the host and proxies to `localhost:4000`.
- [ ] Decide on the day-to-day workflow and document it: native Node and Rails with Postgres in Docker, or `docker compose watch`.

**Design notes**
- `depends_on` alone only orders startup. The health condition is what waits for Postgres to accept connections.
- A real deployment would also need managed secrets, migrations as a separate step, multiple replicas and a load balancer.

---

## Backlog: backend

- **Reading log / stats service:** `POST /reading-sessions` (pages per day) and yearly stats.
- **Book metadata service:** Open Library calls behind `/api/search`, with caching and rate limiting.
- **Events instead of HTTP calls:** publish `shelf_book.archived` through an outbox table, so the database write and the event can't diverge.
- **Circuit breaker** around `reviewsClient` (e.g. `opossum`).
- **Auth at the gateway:** JWT on `/api`, plus a service-to-service token between Node and Ruby.
- **OpenAPI:** `grape-swagger` in Ruby and zod → OpenAPI in Node, generating the frontend's types.
- **Contract tests between services** (Pact, or a shared JSON fixture).
- **Apollo Client** for one screen, compared with `queryCache`.
- **NestJS comparison:** port one module and compare it with the hand-wired layers.
- **Observability:** OpenTelemetry tracing across Node → Ruby.

---

# Part 3: Mobile app

An Android app in `apps/mobile` that mirrors the web app and uses the same API. R0 and R1 need no backend, so they come before M3. In this part, `src/` and `android/` are relative to `apps/mobile/`.

| Decision | Choice | Why |
|---|---|---|
| Scaffold | React Native Community CLI, TypeScript, function components | Direct access to the native project, with no dependency on Expo. The cost is more setup and more manual upgrades |
| Version | React Native **0.88.x** | Still supported, and more settled than 0.89, which was released in December 2026 |
| Platform | **Android only** | One native project to build and test. `ios/` can be generated later, since the TypeScript code is shared |
| Navigation | React Navigation 7: bottom tabs, with a native stack when the detail screen arrives | Widely used, and works with or without Expo |
| Styling | `StyleSheet` | Built in, with no extra build setup |
| Data | axios and the same purpose-built data layer as web | One approach to caching and errors across both apps |
| Tests | Jest + React Native Testing Library | Jest is React Native's default; the test style matches web |
| Sharing code with web | **Copy first.** Extract a root `shared/` package once the duplication becomes a burden | Avoids npm workspace and Metro setup before it pays off |

## Milestone R0: Android scaffold

- [x] Check the JDK, Android SDK and emulator against the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) for 0.88.
- [x] Scaffold `apps/mobile` with `@react-native-community/cli init`, pinned to 0.88.x, without a nested git repo.
- [x] Remove the iOS parts: `ios/`, the CocoaPods `Gemfile` and the `ios` script.
- [x] Add `.node-version`, as in the other apps.
- [x] The app runs on the Android emulator, and an edit shows up through Fast Refresh.
- [x] Typecheck and lint pass, and the scaffold's Jest setup runs one passing test.
- [x] Document the setup and daily commands in `apps/mobile/README.md`.

---

## Milestone R1: Shelf screen on local data

The mobile version of M1.

- [x] Bottom tabs: **My shelf** and a placeholder **Search**, with typed route params.
- [x] Base styling that loosely matches the web app's dark palette: shared colors in `src/theme.ts`, applied to the tab bar, header and screens.
- [x] Copy `types.ts`, `util.ts` and `fixtures.ts` from web, adjusting imports as needed.
- [x] Shelf list with `FlatList`, keyed by book id, showing cover, title, author and year.
- [x] Filter with counts
- [ ] Sort by same options as web
- [ ] Change a book's status, and remove a book.
- [ ] Empty state for each filter.
- [ ] Layout respects safe areas, and touch targets are at least 48dp.
- [ ] Add React Native Testing Library, and test filtering, changing status and removing a book.

**Open question:** React Native has no built-in `<select>`. Choose a control for status and sort, such as a modal list or a row of buttons.

**Design note:** state ownership matches M1. The screen owns `books`, the filter and the sort; the visible list and counts are derived during render.

---

## Milestone R2: Live data

Needs M3.1 for the API, and follows M3.3 so that `useShelf` is settled on web first.

- [ ] Port the HTTP client, `ApiError` and the shelf API functions. `import.meta.env.DEV` becomes `__DEV__`.
- [ ] Keep the API base URL in one config file. It has to be absolute, since there is no Vite proxy: `http://10.0.2.2:4000/api` reaches the host machine from the Android emulator.
- [ ] Port `useShelf`, use it in the shelf screen, and delete the fixtures.
- [ ] Loading, error (with **Retry**), empty and list states, plus pull to refresh.
- [ ] Test the loading, success and error states.
- [ ] Verify with `MOCK_LATENCY=2000 MOCK_FAIL_RATE=0.3`, and with Express stopped.

**Design notes**
- On a USB-connected phone, `adb reverse tcp:4000 tcp:4000` makes the API available at `localhost:4000`.
- CORS is a browser rule, so it doesn't apply to native requests.
- Status changes and removals stay local until the mobile version of M6, as on web.

**After R2:** each data feature (M4–M6) is built on web first, then ported. Those milestones get added here once the web versions settle.
