import type { Loft } from "#src/models/kits/architecture/Loft";

import { computeLoftSurface } from "#src/kits/architecture/computeLoftSurface";
import { BufferAttribute, BufferGeometry } from "three";

// A part, such as a building's or a cliff, as the lofts it is built of, in one geometry, each loft in its own colour
export const createLoftsGeometry = (lofts: readonly Loft[]): BufferGeometry => {
  const { colors, indices, normals, positions } = computeLoftSurface(lofts);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  return geometry;
};
