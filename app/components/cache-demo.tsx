// ─────────────────────────────────────────────────────────────────────────────
// app/components/cache-demo.tsx  →  the three fetch cache strategies side by side.
//
// Next 16 breaking change: fetch is NOT cached by default. This Server Component
// hits the same endpoint three ways and reports how many todos each saw, to make
// the opt-in caching model concrete:
//   • no-store      — always fresh, never cached (what the live list uses)
//   • force-cache   — cached indefinitely until revalidated
//   • revalidate:10 — cached but refreshed at most every 10s (ISR-style)
// ─────────────────────────────────────────────────────────────────────────────
import { api, PAGE_SIZE } from "@/config";
import type { ApiEnvelope, ApiTodo } from "@/lib/types";

async function countWith(init: RequestInit, label: string) {
  try {
    const res = await fetch(`${api}?PageNumber=1&PageSize=${PAGE_SIZE}`, init);
    const json = (await res.json()) as ApiEnvelope<ApiTodo[]>;
    return { label, count: json.data?.length ?? 0, ok: true };
  } catch {
    return { label, count: 0, ok: false };
  }
}

export default async function CacheDemo() {
  const strategies = await Promise.all([
    countWith({ cache: "no-store" }, "no-store"),
    countWith({ cache: "force-cache" }, "force-cache"),
    countWith({ next: { revalidate: 10 } }, "revalidate: 10s"),
  ]);

  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-400">
        fetch cache strategies
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {strategies.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-black/10 bg-white p-3 text-sm shadow-sm dark:border-white/10 dark:bg-neutral-900"
          >
            <p className="font-mono text-xs text-neutral-500">{s.label}</p>
            <p className="mt-1">
              {s.ok ? (
                <>
                  <span className="font-semibold">{s.count}</span> todos
                </>
              ) : (
                <span className="text-red-500">unavailable</span>
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
