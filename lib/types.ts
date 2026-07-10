// Shared types for the todo domain.

// Shape returned by the Softclub API (verified against the live endpoint — the
// swagger schema was incomplete and omitted `isCompleted`).
export type ApiTodo = {
  id: number;
  name: string;
  description: string;
  isCompleted: boolean; // the API's own completion flag (we can't PUT it, so we shadow it locally)
  images: { id: number; imageName: string }[];
};

// What our UI actually renders: the API todo plus the *effective* completed
// state, which is our local override merged on top of the API's `isCompleted`.
export type Todo = ApiTodo & {
  completed: boolean;
};

// Envelope every Softclub endpoint wraps its payload in.
export type ApiEnvelope<T> = {
  data: T;
  errors: string[];
  statusCode: number;
};
