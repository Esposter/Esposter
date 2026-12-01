export const checkIsSameWords = (
  firstIds: Uint32Array,
  firstIndex: number,
  secondIds: Uint32Array,
  secondIndex: number,
  size: number,
): boolean => {
  for (let offset = 0; offset < size; offset++)
    if (firstIds[firstIndex + offset] !== secondIds[secondIndex + offset]) return false;

  return true;
};
