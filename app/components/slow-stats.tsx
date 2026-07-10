// ─────────────────────────────────────────────────────────────────────────────
// app/components/slow-stats.tsx  →  STREAMING with <Suspense>.
//
// An async Server Component with an artificial 2s delay. Wrapped in <Suspense>
// in page.tsx, so the rest of the page streams immediately and this widget
// swaps in once its await resolves — the "loading UI / streaming" pattern.
// ─────────────────────────────────────────────────────────────────────────────
import { getTodos } from "@/lib/api";

export default async function SlowStats() {
  // Pretend this stat is expensive to compute so the streaming boundary is visible.
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const todos = await getTodos();
  const done = todos.filter((t) => t.completed).length;

  return (
    <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
        Progress · streamed
      </p>
      <p className="mt-1 text-sm">
        <span className="font-semibold">{done}</span> of{" "}
        <span className="font-semibold">{todos.length}</span> completed
      </p>
    </div>
  );
}
