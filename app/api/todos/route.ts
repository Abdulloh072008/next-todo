// ─────────────────────────────────────────────────────────────────────────────
// app/api/todos/route.ts  →  ROUTE HANDLER (the custom HTTP API pattern).
//
// This exposes our data over plain HTTP at /api/todos using the Web
// Request/Response APIs. It's the classic "API layer" — and it's what the
// StatsSwr *Client* Component fetches from, so the app shows BOTH patterns side
// by side: Server Components read the DB/API directly (page.tsx), while the
// client fetches JSON over HTTP through this handler.
//
// Next 16 note: Route Handlers are NOT cached by default; a GET can opt in with
// `export const dynamic = 'force-static'`. We leave it dynamic so /api/todos is
// always live for the polling SWR widget.
// ─────────────────────────────────────────────────────────────────────────────
import { revalidatePath } from "next/cache";
import { createTodo, getTodos } from "@/lib/api";

// GET /api/todos → the merged todo list as JSON.
export async function GET() {
  const todos = await getTodos();
  return Response.json({ todos });
}

// POST /api/todos → create a todo from a JSON body { name, description }.
export async function POST(request: Request) {
  const { name, description } = await request.json().catch(() => ({}));
  if (!name || typeof name !== "string") {
    return Response.json({ error: "name is required" }, { status: 400 });
  }
  const id = await createTodo(name, String(description ?? ""));
  revalidatePath("/"); // keep the Server-Component list in sync too
  return Response.json({ id }, { status: 201 });
}
