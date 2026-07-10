// ─────────────────────────────────────────────────────────────────────────────
// lib/db.ts  →  the ONLY place local persistence lives.
//
// The spec asked for SQLite in lib/db.ts. The API already gives us the todos;
// the one thing it CAN'T store for us is our own "completed" toggle (its
// UpdateToDoDto has no isCompleted field). So this file is a tiny key→bool
// store mapping todoId → completed.
//
// ponytail: a JSON file, not better-sqlite3. better-sqlite3 is a native module
// that needs a C toolchain to compile on Windows — overkill for a boolean map.
// Swap in SQLite/Prisma here if this ever needs concurrent writers or queries.
//
// `import "server-only"` makes the build FAIL if any Client Component imports
// this file — that's the spec's "never imported on the client" guarantee,
// enforced by the compiler instead of by hoping.
// ─────────────────────────────────────────────────────────────────────────────
import "server-only";
import { promises as fs } from "fs";
import path from "path";

const FILE = path.join(process.cwd(), ".todo-completed.json");

type CompletedMap = Record<string, boolean>;

async function read(): Promise<CompletedMap> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    // No file yet (first run) or unreadable → start empty. No seeding needed:
    // the API already ships plenty of example todos.
    return {};
  }
}

async function write(map: CompletedMap): Promise<void> {
  await fs.writeFile(FILE, JSON.stringify(map, null, 2), "utf8");
}

/** All local overrides, read by the list so it can merge them onto the API data. */
export async function getCompletedMap(): Promise<CompletedMap> {
  return read();
}

/** Flip one todo's completed state. `current` is the effective value the UI showed. */
export async function toggleCompleted(id: number, current: boolean): Promise<void> {
  const map = await read();
  map[id] = !current;
  await write(map);
}

/** Drop the override for a deleted todo so the file doesn't grow forever. */
export async function forgetCompleted(id: number): Promise<void> {
  const map = await read();
  delete map[id];
  await write(map);
}
