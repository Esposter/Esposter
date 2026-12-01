// The element at an index the caller's invariant keeps in range. It throws when that invariant breaks, so a broken
// Invariant is raised where it happens rather than read as a fallback
export const takeOne = <T extends ArrayLike<unknown>>(values: T, index: number): T[number] => {
  if (!(index >= 0 && index < values.length))
    throw new RangeError(`Index ${index} is out of range for ${values.length} values`);
  return values[index];
};
