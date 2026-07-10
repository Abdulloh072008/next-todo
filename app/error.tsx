// ─────────────────────────────────────────────────────────────────────────────
// error.tsx → ERROR BOUNDARY for the route.
//
// Must be a Client Component ('use client'): React error boundaries run on the
// client. If the Server Component throws (e.g. the todos API is down), Next
// renders this instead of a crash, and `reset()` retries rendering the segment.
// ─────────────────────────────────────────────────────────────────────────────
"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 px-4 py-20 text-center">
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="max-w-md text-sm text-neutral-500">
        Couldn’t load todos — the API may be unreachable. {error.message}
      </p>
      <button
        onClick={reset}
        className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900"
      >
        Try again
      </button>
    </main>
  );
}
