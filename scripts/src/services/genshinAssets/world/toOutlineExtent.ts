import type { CityAreaExtent } from "#src/models/genshinAssets/world/CityAreaExtent";
import type { GroundPoint } from "genshin-engine";

// The box round an outline, in the axes the outline is given in
export const toOutlineExtent = (outline: readonly GroundPoint[]): CityAreaExtent => {
  const xs = outline.map(({ x }) => x);
  const zs = outline.map(({ z }) => z);
  return { maxX: Math.max(...xs), maxZ: Math.max(...zs), minX: Math.min(...xs), minZ: Math.min(...zs) };
};
