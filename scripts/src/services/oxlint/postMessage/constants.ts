// The names the DOM gives a window: the global `window`, the frames `parent`, `top` and `opener`, and the property
// `contentWindow`. `self` is left out, since it is a window in a page but a worker's scope in a worker, and syntax
// Cannot tell the two apart
export const WINDOW_RECEIVER_NAMES: ReadonlySet<string> = new Set([
  "contentWindow",
  "opener",
  "parent",
  "top",
  "window",
]);
export const TARGET_ORIGIN_MESSAGE =
  "A message posted to a window needs its target origin as the second argument: without one, a page of any origin can receive the message.";
