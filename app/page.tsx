// ─────────────────────────────────────────────────────────────────────────────
// app/page.tsx  →  the HOME PAGE, an async SERVER COMPONENT.
//
// CONCEPT MAP (which file demonstrates what):
//   app/page.tsx ............... Server Component fetching data on the server
//   lib/api.ts ................. fetch() data-fetching + cache strategies (server-only)
//   lib/db.ts .................. local persistence (server-only, spec's "lib/db.ts")
//   app/actions.ts ............. Server Actions (add / toggle / delete / edit)
//   app/api/todos/route.ts ..... Route Handler (GET + POST over HTTP)
//   components/stats-swr.tsx ... Client Component fetching that route with SWR
//   components/slow-stats.tsx .. Streaming with <Suspense> (2s artificial delay)
//   components/cache-demo.tsx .. force-cache / no-store / revalidate demo
//   loading.tsx ................ route-level streaming skeleton
//   error.tsx .................. error boundary
//
// This component reads todos DIRECTLY from the data layer on the server (no API
// round-trip from the browser) and renders them. Because getTodos() uses a
// no-store fetch, the page is dynamic and always shows live data.
// ─────────────────────────────────────────────────────────────────────────────
import { Suspense } from "react";
import { getTodos } from "@/lib/api";
import AddTodo from "@/app/components/add-todo";
import TodoItem from "@/app/components/todo-item";
import StatsSwr from "@/app/components/stats-swr";
import SlowStats from "@/app/components/slow-stats";
import CacheDemo from "@/app/components/cache-demo";

export default async function Home() {
  // ── Server Component fetching data on the server ──
  const todos = await getTodos();

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Todos</h1>
        <p className="text-sm text-neutral-500">
          A Next.js 16 data-fetching reference · data from the Softclub API
        </p>
      </header>

      {/* Server Action to add a todo (client wrapper shows a pending state) */}
      <div className="mb-6">
        <AddTodo />
      </div>

      {/* Two stat widgets: one streamed from the server, one fetched by the
          client with SWR — the same numbers via two different patterns. */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <Suspense
          fallback={
            <div className="rounded-xl border border-black/10 bg-white p-4 text-sm text-neutral-400 shadow-sm dark:border-white/10 dark:bg-neutral-900">
              Crunching progress…
            </div>
          }
        >
          {/* Streaming / Suspense — slow part loads separately */}
          <SlowStats />
        </Suspense>
        <StatsSwr />
      </div>

      {/* The list itself (Server Component read) */}
      {todos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-black/15 p-10 text-center text-sm text-neutral-500 dark:border-white/15">
          No todos yet. Add your first one above. ✨
        </div>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </ul>
      )}

      {/* Caching strategies demo */}
      <section className="mt-8">
        <CacheDemo />
      </section>
    </main>
  );
}