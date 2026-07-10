// ─────────────────────────────────────────────────────────────────────────────
// app/components/todo-item.tsx  →  one row in the list.
//
// A Client Component only because it holds a little "editing" UI state. The
// mutations themselves are plain <form action={serverAction}> calls — toggle,
// edit and delete each POST straight to a Server Action, which revalidates '/'.
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import { useState } from "react";
import { url } from "@/config";
import type { Todo } from "@/lib/types";
import { deleteTodoAction, editTodoAction, toggleTodoAction } from "@/app/actions";

export default function TodoItem({ todo }: { todo: Todo }) {
  const [editing, setEditing] = useState(false);
  const image = todo.images?.[0];

  if (editing) {
    return (
      <li className="rounded-xl border border-black/10 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-neutral-900">
        <form
          action={editTodoAction}
          onSubmit={() => setEditing(false)}
          className="flex flex-col gap-2"
        >
          <input type="hidden" name="id" value={todo.id} />
          <input
            name="name"
            defaultValue={todo.name}
            required
            className="rounded-lg border border-black/10 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-white/15"
          />
          <textarea
            name="description"
            defaultValue={todo.description}
            rows={2}
            className="resize-none rounded-lg border border-black/10 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-white/15"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg px-3 py-1.5 text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900"
            >
              Save
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 rounded-xl border border-black/10 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-neutral-900">
      {/* Toggle completed — writes the local override via the Server Action */}
      <form action={toggleTodoAction} className="shrink-0">
        <input type="hidden" name="id" value={todo.id} />
        <input type="hidden" name="current" value={String(todo.completed)} />
        <button
          type="submit"
          aria-label={todo.completed ? "Mark as not done" : "Mark as done"}
          className={`flex h-5 w-5 items-center justify-center rounded-md border text-xs ${
            todo.completed
              ? "border-green-600 bg-green-600 text-white"
              : "border-black/25 dark:border-white/25"
          }`}
        >
          {todo.completed ? "✓" : ""}
        </button>
      </form>

      {image ? (
        // Plain <img> keeps this dependency-free (no next/image remote config).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${url}/${image.imageName}`}
          alt=""
          className="h-10 w-10 shrink-0 rounded-md object-cover"
        />
      ) : null}

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-medium ${
            todo.completed ? "text-neutral-400 line-through" : ""
          }`}
        >
          {todo.name}
        </p>
        {todo.description ? (
          <p className="truncate text-xs text-neutral-500">{todo.description}</p>
        ) : null}
      </div>

      <button
        onClick={() => setEditing(true)}
        className="shrink-0 rounded-lg px-2 py-1 text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
      >
        Edit
      </button>

      <form action={deleteTodoAction} className="shrink-0">
        <input type="hidden" name="id" value={todo.id} />
        <button
          type="submit"
          className="rounded-lg px-2 py-1 text-xs text-red-500 hover:text-red-600"
        >
          Delete
        </button>
      </form>
    </li>
  );
}
