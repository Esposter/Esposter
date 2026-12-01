import type { TerrainSelection } from "genshin-engine";

export const checkIsSelectionSettled = (
  { count, keys }: TerrainSelection,
  checkIsSettled: (key: number) => boolean,
): boolean => {
  for (let index = 0; index < count; index++) {
    const key = keys[index];
    if (key !== undefined && !checkIsSettled(key)) return false;
  }
  return true;
};
