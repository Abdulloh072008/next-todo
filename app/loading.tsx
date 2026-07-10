// ─────────────────────────────────────────────────────────────────────────────
// loading.tsx → STREAMING at the route level.
//
// Next wraps the whole page in a <Suspense> whose fallback is this component.
// While page.tsx does its server work (fetching todos), the user instantly sees
// this skeleton instead of a blank screen. It swaps out for the real page once
// the server is ready.
// ─────────────────────────────────────────────────────────────────────────────
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <div className="mb-6 h-8 w-48 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800" />
      <div className="mb-4 h-24 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />
      <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />
        ))}
      </div>
    </main>
  );
}
