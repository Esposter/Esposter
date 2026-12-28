import type { Loft } from "#src/models/kits/architecture/Loft";

import { computeLoftSurface } from "#src/kits/architecture/computeLoftSurface";
import { GLOW_ATTRIBUTE, SHINE_ATTRIBUTE, SHINE_RIM_ATTRIBUTE } from "#src/nodes/constants";
import { BufferAttribute, BufferGeometry } from "three";

// A part, such as a building's or a cliff, as the lofts it is built of, in one geometry, each loft in its own colour,
// With the light it gives off where any of them glows or shines
export const createLoftsGeometry = (lofts: readonly Loft[]): BufferGeometry => {
  const { colors, glows, indices, normals, positions, shineRims, shines } = computeLoftSurface(lofts);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  if (glows) geometry.setAttribute(GLOW_ATTRIBUTE, new BufferAttribute(glows, 3));
  if (shines) geometry.setAttribute(SHINE_ATTRIBUTE, new BufferAttribute(shines, 3));
  if (shineRims) geometry.setAttribute(SHINE_RIM_ATTRIBUTE, new BufferAttribute(shineRims, 4));
  geometry.setIndex(new BufferAttribute(indices, 1));
  return geometry;
};
