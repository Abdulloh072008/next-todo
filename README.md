# Next.js 16 Data-Fetching Todo — a learning reference

A working Todo app that demonstrates **every major data-fetching pattern** in the
Next.js App Router. Data comes from the public **Softclub Todo API**
(`https://to-dos-api.softclub.tj`), and completion state is stored locally.

```bash
npm install
npm run dev      # http://localhost:3000
```

No database setup, no env vars, no build tools required.

---

## Folder structure

```
todo/
├── config.ts                     # API base URLs + page size
├── lib/
│   ├── types.ts                  # Todo / ApiTodo / envelope types
│   ├── api.ts                    # server-only: all Softclub API access (fetch)
│   └── db.ts                     # server-only: local "completed" store (JSON file)
├── app/
│   ├── layout.tsx                # root layout + fonts + metadata
│   ├── page.tsx                  # HOME — async Server Component (reads todos on the server)
│   ├── loading.tsx               # route-level streaming skeleton
│   ├── error.tsx                 # error boundary (Client Component)
│   ├── actions.ts                # Server Actions: add / toggle / delete / edit
│   ├── api/todos/route.ts        # Route Handler: GET + POST over HTTP
│   └── components/
│       ├── add-todo.tsx          # Client form → invokes a Server Action (pending state)
│       ├── todo-item.tsx         # Server Component: toggle/delete via Server Actions
│       ├── stats-swr.tsx         # Client Component: fetches /api/todos with SWR
│       ├── slow-stats.tsx        # Streaming: 2s delay, wrapped in <Suspense>
│       └── cache-demo.tsx        # force-cache / no-store / revalidate side by side
└── .todo-completed.json          # auto-created local store (gitignored)
```

## Which file demonstrates which concept

| Concept | File |
| --- | --- |
| **Server Component fetching on the server** (no API round-trip) | `app/page.tsx` |
| **`fetch` data layer + cache strategies** | `lib/api.ts` |
| **Server-only local persistence** (spec's `lib/db.ts`) | `lib/db.ts` |
| **Server Actions** (add / toggle / delete / edit) | `app/actions.ts` |
| **Route Handler** (custom HTTP API, GET + POST) | `app/api/todos/route.ts` |
| **Client Component fetching with SWR** | `app/components/stats-swr.tsx` |
| **Streaming with `<Suspense>`** (slow part loads separately) | `app/components/slow-stats.tsx` |
| **Route-level streaming** | `app/loading.tsx` |
| **Error boundary** | `app/error.tsx` |
| **Caching & revalidation demo** | `app/components/cache-demo.tsx` |
| **Client form invoking a Server Action** | `app/components/add-todo.tsx` |

---

## The data model (why "completed" is local)

The Softclub API todo looks like this (verified against the live endpoint — the
swagger schema was incomplete):

```jsonc
{ "id": 1300, "name": "Practise", "description": "…", "isCompleted": true,
  "images": [{ "id": 1728, "imageName": "….png" }] }
```

It exposes `isCompleted`, **but the update DTO (`{ id, name, description }`) has no
way to change it.** So this app keeps its own completion toggle in
`.todo-completed.json` (`lib/db.ts`) and merges it on top of the API's value:

```
effective completed = localOverride[id] ?? apiTodo.isCompleted
```

This is why you see two patterns at once: **todos come from the real API**, while
**mutating "completed" is a local server mutation** — both revalidated the same way.

> A JSON file stands in for the spec's SQLite. `better-sqlite3` is a native module
> that needs a C toolchain to build on Windows; for a `id → bool` map it's overkill.
> Swap `lib/db.ts` for SQLite/Prisma if you ever need real queries.

## Softclub API endpoints used

| Method | Endpoint | Notes |
| --- | --- | --- |
| `GET` | `/api/to-dos?PageNumber=&PageSize=` | list (paginated); returns `{ data, errors, statusCode }` |
| `POST` | `/api/to-dos` | **multipart/form-data** — `Name`, `Description`, `Images` all required |
| `PUT` | `/api/to-dos` | JSON `{ id, name, description }` |
| `DELETE` | `/api/to-dos?id=` | delete by id |
| `GET` | `/api/to-dos/{id}` | single todo |
| images | `/images/{imageName}` | uploaded image files |

Because `POST` **requires** an image, `lib/api.ts` attaches a 1×1 placeholder PNG
when you add a todo without uploading one.

## Next.js 16 gotcha baked into the demo

In Next 16, **`fetch` is no longer cached by default** — an uncached `fetch`
behaves like `no-store`. You opt into caching explicitly. `cache-demo.tsx` shows
the three strategies against the same URL so you can watch the difference on reload:

- `cache: 'force-cache'` → static, never changes
- `cache: 'no-store'` → dynamic, fresh every request
- `next: { revalidate: 30 }` → ISR, refreshes at most every 30s

After every mutation the Server Actions call `revalidatePath('/')` so the
Server-Component list re-renders with fresh data.
