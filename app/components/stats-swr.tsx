// ─────────────────────────────────────────────────────────────────────────────
// app/components/stats-swr.tsx  →  CLIENT-side data fetching with SWR.
//
// The mirror image of the server patterns: instead of reading the data layer on
// the server, this Client Component fetches our own Route Handler (/api/todos)
// over HTTP from the browser and re-polls it every few seconds. Same numbers as
// <SlowStats/>, arrived at the other way round.
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import useSWR from "swr";
import type { Todo } from "@/lib/types";

const fetcher = (u: string): Promise<{ todos: Todo[] }> =>
  fetch(u).then((r) => r.json());

export default function StatsSwr() {
  const { data, error, isLoading } = useSWR("/api/todos", fetcher, {
    refreshInterval: 5000,
  });

  const todos = data?.todos ?? [];
  const done = todos.filter((t) => t.completed).length;

  return (
    <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
        Live stats · SWR
      </p>
      {error ? (
        <p className="mt-1 text-sm text-red-500">Failed to load</p>
      ) : isLoading ? (
        <p className="mt-1 text-sm text-neutral-400">Loading…</p>
      ) : (
        <p className="mt-1 text-sm">
          <span className="font-semibold">{done}</span> done ·{" "}
          <span className="font-semibold">{todos.length - done}</span> left ·{" "}
          <span className="font-semibold">{todos.length}</span> total
        </p>
      )}
    </div>
  );
}
