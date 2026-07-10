// ─────────────────────────────────────────────────────────────────────────────
// app/components/add-todo.tsx  →  CLIENT wrapper around the addTodoAction.
//
// The <form action={addTodoAction}> calls the Server Action directly — no fetch,
// no onSubmit handler. This component is a Client Component only so the submit
// button can read useFormStatus() and show a pending state while the action runs.
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import { useFormStatus } from "react-dom";
import { addTodoAction } from "@/app/actions";

function SubmitButton() {
  // useFormStatus reflects the pending state of the nearest parent <form>.
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900"
    >
      {pending ? "Adding…" : "Add todo"}
    </button>
  );
}

export default function AddTodo() {
  return (
    <form
      action={addTodoAction}
      className="flex flex-col gap-3 rounded-xl border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900"
    >
      <input
        name="name"
        required
        placeholder="What needs doing?"
        className="rounded-lg border border-black/10 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-white/15"
      />
      <textarea
        name="description"
        rows={2}
        placeholder="Description (optional)"
        className="resize-none rounded-lg border border-black/10 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-white/15"
      />
      <div className="flex items-center justify-between gap-3">
        <input
          type="file"
          name="image"
          accept="image/*"
          className="text-xs text-neutral-500 file:mr-3 file:rounded-md file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5 file:text-xs file:text-neutral-700 dark:file:bg-neutral-800 dark:file:text-neutral-200"
        />
        <SubmitButton />
      </div>
    </form>
  );
}
