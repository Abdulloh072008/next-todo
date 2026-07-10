// ─────────────────────────────────────────────────────────────────────────────
// lib/api.ts  →  all access to the external Softclub REST API.
//
// Server-only (see the `server-only` import): these functions run in Server
// Components, Server Actions and Route Handlers — never shipped to the browser.
//
// This is where the "fetching data with the fetch API" pattern lives (Next 16
// docs: getting-started/fetching-data). Note a Next 16 breaking change:
// **fetch is NOT cached by default anymore.** You opt into caching explicitly
// with `cache: 'force-cache'` or `next: { revalidate }`. See cache-demo.tsx.
// ─────────────────────────────────────────────────────────────────────────────
import "server-only";
import { api, PAGE_SIZE } from "@/config";
import { getCompletedMap } from "@/lib/db";
import type { ApiEnvelope, ApiTodo, Todo } from "@/lib/types";

// A 1×1 transparent PNG. The API's POST requires at least one image (multipart
// field `Images`), so when the user doesn't upload one we attach this so a
// plain "title only" add still works.
const PLACEHOLDER_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M8AAAMCAQAHiKZdAAAAAElFTkSuQmCC";

function placeholderImage(): File {
  const bytes = Uint8Array.from(atob(PLACEHOLDER_PNG_BASE64), (c) => c.charCodeAt(0));
  return new File([bytes], "placeholder.png", { type: "image/png" });
}

// Raw list from the API. `no-store` = always fresh: this is the live source of
// truth and we re-render it after every mutation, so caching it would only get
// in the way. (Contrast with cache-demo.tsx which shows the cached strategies.)
async function fetchApiTodos(): Promise<ApiTodo[]> {
  const res = await fetch(`${api}?PageNumber=1&PageSize=${PAGE_SIZE}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Todos API responded ${res.status}`);
  const json = (await res.json()) as ApiEnvelope<ApiTodo[]>;
  return json.data ?? [];
}

/**
 * The list the UI renders: API todos with our local `completed` override merged
 * on top of the API's own `isCompleted`. Both fetches run in parallel.
 */
export async function getTodos(): Promise<Todo[]> {
  const [apiTodos, completed] = await Promise.all([fetchApiTodos(), getCompletedMap()]);
  return apiTodos
    .map((t) => ({ ...t, completed: completed[t.id] ?? t.isCompleted }))
    .sort((a, b) => b.id - a.id); // newest first
}

/** POST a new todo (multipart/form-data — Name, Description, Images are required). */
export async function createTodo(name: string, description: string, image?: File): Promise<number> {
  const body = new FormData();
  body.set("Name", name);
  body.set("Description", description || name);
  body.set("Images", image && image.size > 0 ? image : placeholderImage());

  const res = await fetch(api, { method: "POST", body });
  if (!res.ok) throw new Error(`Create failed: ${res.status}`);
  const json = (await res.json()) as ApiEnvelope<number>;
  return json.data;
}

/** PUT an edit (JSON UpdateToDoDto: { id, name, description }). */
export async function updateTodo(id: number, name: string, description: string): Promise<void> {
  const res = await fetch(api, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, name, description }),
  });
  if (!res.ok) throw new Error(`Update failed: ${res.status}`);
}

/** DELETE by id (?id= query param). */
export async function deleteTodo(id: number): Promise<void> {
  const res = await fetch(`${api}?id=${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
}
