// The element at an index the caller's invariant keeps in range, typed as present: the engine's copy of
// `@esposter/shared`'s read, with the same contract, since the engine does not depend on that package. It invents no
// Fallback, so a broken invariant reads `undefined` where it breaks rather than a plausible 0
export const takeOne = <T extends ArrayLike<unknown>>(values: T, index: number): T[number] => values[index];
