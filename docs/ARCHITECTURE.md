# Frontend architecture

How Shelf's web app is organized, and why. It covers both what's in place and the target design for upcoming milestones; milestone tags (M5, M8, …) refer to [PLAN.md](../PLAN.md). The web app lives in `apps/web/`, and `src/` paths here are relative to it.

---

## 1. Kinds of state

The app holds **several different kinds of state**, and each has a natural home.

| Kind | Examples (in this app) | Where it lives | Tool |
|---|---|---|---|
| **Server state** | the shelf, a book's details, search results | the backend; the app holds a *cache* of it | an API layer + the query cache (M5) |
| **URL state** | current page, `?status=reading`, `?q=dune`, `?sort=title` | the address bar | React Router (M7): `useSearchParams`, `useParams` |
| **Local UI state** | is this dropdown open, a text input's draft value | one component | `useState` / `useReducer` |
| **Shared client state** | theme, grid/list view preference, multi-select | the browser only, needed by distant components | **Context** (rarely changes) or **Zustand** (changes often, or many consumers), both M8 |
| **Form state** | the notes and rating being edited | the form | uncontrolled inputs + `FormData` / `useActionState` (M7) |

Two rules follow from the table:
- **Server data is a cache, not app state.** Keeping it in a global store next to UI state means hand-writing loading flags, staleness and "refetch after save" for every resource. It lives in a **dedicated cache layer** instead, and the client store stays small.
- **Derive, don't duplicate.** A filtered or sorted list, a count, or "is this book already on the shelf?" is computed during render from existing state. Don't keep a copy in `useState` and try to keep it in sync with an effect.

---

## 2. Getting data from a server: the layers

```
Component  ──calls──▶  feature hook        ──calls──▶  API function          ──uses──▶  HTTP client
ShelfPage              useShelf(status)                getShelf(status)                 serverApi (axios instance)
                       useUpdateBook()                 updateBook(id, patch)            interceptors, baseURL,
                       (cache, loading, errors)        (URL, params, types)             timeout, error mapping
```

Each layer has one job and can change on its own:
- **HTTP client** (`lib/http.ts`): transport concerns, i.e. base URL, timeout, auth headers, and turning every failure into one `ApiError` type. Swap axios for `fetch` here and nothing else changes.
- **API functions** (`src/app/*/api.ts`): one function per endpoint, typed inputs and outputs, returning **data**, not HTTP responses. External APIs get **mapped into app types** here (Open Library's `author_name[0]` → `author`), so a change on their side breaks one function instead of twenty components.
- **Hooks** (`src/app/*/queries.ts`, from M5): React-facing. They connect the API functions to the cache and expose `{ data, error, isLoading }` / `mutate`. They also own the cache keys.
- **Components**: render and handle events. They never import axios and never build URLs.

Alternatives considered:
1. **Framework data loading** (Next.js Server Components, React Router loaders, TanStack Start): fetches before or while the route renders, which avoids waterfalls, but needs a framework or router-level data model this app doesn't have.
2. **Client-side data libraries** (TanStack Query, SWR, RTK Query): the closest match to what M5 and M6 build, and the likely replacement if the custom layer outgrows its scope.
3. **Custom hooks over an axios layer**: the current approach, with a cache added in M5.

Why plain `useEffect` fetching falls short, and why M5 replaces it:
- **Race conditions.** Type "du", then "dune". If the "du" response arrives last, the screen shows the wrong results.
- **No cache.** Navigate away and back and it fetches again with a spinner. Two components needing the same data make two requests.
- **Waterfalls.** The parent fetches, renders, then the child starts its fetch.
- **Boilerplate.** Every fetch needs `data` / `error` / `isLoading` state, retries, and refetch logic.
- **StrictMode** runs effects twice in development. That's on purpose: it surfaces missing cleanup.

---

## 3. HTTP clients: axios (and how it compares to `fetch`)

### The client

```ts
// src/lib/http.ts
export const serverApi = createHttpClient({ baseURL: '/api', timeout: 10_000 })

// src/app/shelf/api.ts
export const getShelf = (
  status?: ReadingStatus,
  options?: { signal?: AbortSignal }
): Promise<ShelfBook[]> => {
  const config = { params: { status }, signal: options?.signal }

  return serverApi.get<ShelfBook[]>('/shelf', config).then(response => response.data)
}
```

`createHttpClient` creates an axios instance with the shared interceptors: request/response logging in dev, and one error type (`ApiError`) for the whole app.

Conventions:
- **Instances** (`axios.create`) hold per-host config. Use one per backend or API.
- **Interceptors** run on every request or response. They currently handle logging and error normalization. Auth headers, token refresh and retries would also go here.
- **Errors:** axios **rejects on any non-2xx status**. `axios.isAxiosError(e)`, then `e.response?.status` and `e.response?.data`. If there's no `e.response`, it was a network error or timeout (`e.code === 'ECONNABORTED'`).
- **Cancellation:** pass `{ signal: controller.signal }`. Canceled requests reject with an error where `axios.isCancel(e)` is true. They're never shown to the user.
- **Typing:** `http.get<T>()` types `response.data` as `T`. It's a **promise, not a validation**: the server can still send something else. Validating with zod at the boundary is in the backlog.
- **`params`** builds the query string and drops `undefined` values.

### axios vs `fetch`

| | `fetch` (built in) | axios |
|---|---|---|
| Non-2xx status (404, 500) | **resolves**; needs a `res.ok` check | rejects |
| JSON | manual `JSON.stringify` + header, `await res.json()` | automatic both ways |
| Timeout | `AbortSignal.timeout(ms)` | `timeout` option |
| Base URL / shared config | write a wrapper | `axios.create` |
| Interceptors | write a wrapper | built in |
| Query params | `new URLSearchParams(...)` | `params` option |
| Cancellation | `AbortController` | `AbortController` (same) |
| Bundle size | 0 | ~13 KB gzipped |
| Upload progress | no (streams only) | yes (`onUploadProgress`) |

Shelf uses axios for its instances, interceptors and error behavior. It's wrapped in `lib/http.ts`, so moving to `fetch` later would be contained there. The main thing to handle in that move is that **`fetch` doesn't reject on 404 or 500**.

---

## 4. The data layer

What M5 and M6 implement, with the TanStack Query equivalent for reference.

| Concept | What it means | In Shelf (M5–M6) | TanStack Query name |
|---|---|---|---|
| **Cache** | Keep responses in memory keyed by what was asked for | `queryCache` (a `Map`) | `QueryClient` / `QueryCache` |
| **Query key** | Serializable id for a request: `['shelf', 'list', { status }]` | `shelfKeys` factory | `queryKey` |
| **De-duping** | Two components ask for the same key at once → one request | share the in-flight promise | automatic |
| **Staleness** | Data is "fresh" for N ms; after that, show it but refetch in the background (stale-while-revalidate) | `staleTime` + `fetchedAt` | `staleTime` |
| **Loading vs fetching** | No data yet (spinner) vs refreshing data already on screen (subtle indicator) | `isLoading` / `isFetching` | `isPending` / `isFetching` |
| **Invalidation** | After a write, mark related keys stale and refetch the ones on screen | `invalidate(prefix)` | `invalidateQueries` |
| **Direct cache writes** | Put a server response or an optimistic value straight into the cache | `setData(key, updater)` | `setQueryData` |
| **Optimistic update** | Update the UI before the server confirms, roll back on failure | `onMutate` → snapshot, `onError` → restore | same |
| **Garbage collection** | Drop unused entries after a while | backlog | `gcTime` |
| **Retries, refetch on focus** | Resilience and freshness | backlog | built in |

How caching per key fixes race conditions: in M3, a slow "want" response could land after a switch to "reading" and overwrite the screen. With a cache, each response is stored **under its own key**, and the screen reads the key for the *current* filter. A late response just fills in a different entry.

Two ways to keep a list fresh after a create, update or delete:
1. **Invalidate and refetch**: simple and always correct, at the cost of an extra request and a short delay.
2. **Write the server's response into the cache**: instant and no extra request, but every cached list the item appears in must be updated. (Easy for one list, harder with server-side filters and pagination.)

The default is (2) for the detail view and (1) for lists. M6 confirms the choice.

---

## 5. Client state: useState → Context → Zustand / Redux

Start with the simplest tool that works and escalate:

1. **`useState` in the component that needs it.**
2. **Lift state up** to the nearest common parent and pass props down. This is fine for a level or two.
3. **Composition** (`children`, passing components as props) often removes prop drilling without any global state.
4. **Context** suits values that change rarely and many components read: theme, current user, locale. The catch is that *every* consumer re-renders when the value changes, and Context has no selectors.
5. **Zustand** (or Jotai) suits shared state that changes often or has many consumers. Components subscribe with a **selector**, `useStore(s => s.view)`, and only re-render when that slice changes. It's tiny, needs no provider, and has middleware like `persist`. (Under the hood it's `subscribe` + `useSyncExternalStore`, the same as the M5 cache.)
6. **Redux Toolkit** suits large teams that want strict conventions and time-travel devtools. It's more structure than Shelf needs; a comparison is in the backlog.

---

## 6. React 18 / 19 features

**React 18:**
- `createRoot`, **automatic batching** (multiple `setState` calls cause one render, even in promises and timeouts)
- **StrictMode** double-invokes effects in dev
- `useTransition` / `useDeferredValue` to mark updates as non-urgent so typing stays snappy
- `useId` (accessible ids), `useSyncExternalStore` (subscribing to outside stores)
- Suspense for `React.lazy` code splitting

**React 19 and later:**
- **Actions**: pass an async function to `<form action={fn}>`. React tracks the pending state, and uncontrolled fields reset after it succeeds.
- **`useActionState(fn, initial)`** returns `[state, formAction, isPending]`. It's good for "submit → show server validation error".
- **`useFormStatus()`** lets a child of a `<form>` (say a `SubmitButton`) read `pending` without prop drilling.
- **`useOptimistic(state, updateFn)`** shows an optimistic value while an action is in flight.
- **`use(promise | context)`** reads a promise (suspends until it resolves) or a context, and unlike hooks it may be called conditionally. The promise must be cached or stable.
- **`ref` is a normal prop.** `forwardRef` is no longer needed. `<Context>` can be used directly as a provider.
- **React Compiler** (1.0 since late 2025) memoizes automatically, so hand-written `useMemo` / `useCallback` / `memo` are needed much less. Enabling it is in the backlog.
- **19.2**: `<Activity>` hides UI while keeping its state, and `useEffectEvent` reads the latest props or state inside an effect without re-running it.
- **Server Components** aren't used: this is a client-rendered Vite app.

---

## 7. Effects

Most logic doesn't need `useEffect`:
- **Derived from props or state?** Compute it during render.
- **A reaction to a user event?** Put it in the event handler. A POST on button click belongs in `onClick`, not in an effect watching a flag.
- **Resetting state when a prop changes?** Pass a `key` to remount the component.
- **Fetching data?** Put it behind a hook in your data layer (or a library or route loader), not in an ad-hoc effect in the component.

Effects are for **synchronizing with external systems**: subscriptions, timers, non-React widgets, `document.title`, and so on. Anything an effect sets up, it also cleans up.

---

## 8. Folder structure

Domain code is grouped by **feature** under `src/app/`. Shared code moves *up* only once two features need it. Folders are added as milestones need them; the ones marked with a milestone don't exist yet.

```
apps/web/src/
  App.tsx, main.tsx
  app/
    shelf/
      api.ts            getShelf, getBook, addBook, updateBook, removeBook
      types.ts
      util.ts
      fixtures.ts       local sample data, removed in M3.3
      useShelf.ts       (M3.3)
      queries.ts        shelfKeys and feature hooks (M5)
    search/
      api.ts            Open Library client, and mapping to app types (M4)
  components/           ShelfPage, FilterBar, ShelfList, ShelfItem, HeaderBar, BaseButton
  lib/                  http.ts (client factory, interceptors, ApiError); queryCache.ts (M5)
  hooks/                generic hooks: useDebouncedValue (M4), useApiQuery (M5), useApiMutation (M6)
  stores/               Zustand stores (M8)
  mocks/                MSW backend (tests only after M3.2; never imported by app code)
  test/                 test setup (M3.3) and renderWithProviders (M10)
```
