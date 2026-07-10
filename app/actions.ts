// ─────────────────────────────────────────────────────────────────────────────
// app/actions.ts  →  SERVER ACTIONS (the "mutating data" pattern).
//
// The file-level 'use server' marks every export as a Server Action: an async
// function that runs on the server but can be called straight from a <form
// action={...}> in a Server OR Client Component. No API route, no fetch, no
// client JS to write.
//
// After each mutation we call revalidatePath('/'). The home page reads todos
// fresh, but revalidatePath also busts Next's client Router Cache so a
// navigation/refresh shows the new data immediately instead of a stale snapshot.
// ─────────────────────────────────────────────────────────────────────────────
"use server";

import { revalidatePath } from "next/cache";
import { createTodo, deleteTodo, updateTodo } from "@/lib/api";
import { forgetCompleted, toggleCompleted } from "@/lib/db";

export async function addTodoAction(formData: FormData) {
  // Validate at the trust boundary: Server Actions are reachable by direct POST,
  // not just through our form, so never trust the input blindly.
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return; // ignore empty submits

  const description = String(formData.get("description") ?? "").trim();
  const image = formData.get("image");

  await createTodo(name, description, image instanceof File ? image : undefined);
  revalidatePath("/"); // ← cache revalidation: re-render the list with the new todo
}

export async function toggleTodoAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const current = formData.get("current") === "true";
  if (!Number.isFinite(id)) return;

  // Completion is stored locally (the API can't update it), so this writes the
  // JSON store rather than calling the API.
  await toggleCompleted(id, current);
  revalidatePath("/");
}

export async function deleteTodoAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  await deleteTodo(id); // remove from the API
  await forgetCompleted(id); // and drop the local override
  revalidatePath("/");
}

export async function editTodoAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  if (!Number.isFinite(id) || !name) return;

  const description = String(formData.get("description") ?? "").trim();
  await updateTodo(id, name, description);
  revalidatePath("/");
}
