import { checkIsMaybeReactive } from "#src/internal/util/reactivity/checkIsMaybeReactive";

// Mirrors vue's `toRaw` without importing it (`MaybeReactive` says why): the `__v_raw` flag is followed recursively —
// Reactive, readonly, shallow and nested proxy wraps alike — until it reaches the raw target.
export const getRawData = <T>(data: T): T => {
  // oxlint-disable-next-line no-underscore-dangle -- runtime: `__v_raw` is Vue's own marker for a proxy's target
  const raw = checkIsMaybeReactive(data) ? data.__v_raw : undefined;
  return raw ? getRawData(raw) : data;
};
