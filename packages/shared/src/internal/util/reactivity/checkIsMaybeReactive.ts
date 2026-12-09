import type { MaybeReactive } from "#src/internal/models/reactivity/MaybeReactive";

// Any object may be a proxy, and the flag is optional on every one, so the guard narrows to the shape the flag takes
export const checkIsMaybeReactive = <T>(data: T): data is MaybeReactive<T> & T =>
  typeof data === "object" && data !== null;
