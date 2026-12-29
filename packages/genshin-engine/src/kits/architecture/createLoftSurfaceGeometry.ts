import type { LoftSurface } from "#src/models/kits/architecture/LoftSurface";

import { GLOW_ATTRIBUTE, SHINE_ATTRIBUTE, SHINE_RIM_ATTRIBUTE } from "#src/nodes/constants";
import { Box3, BufferAttribute, BufferGeometry, Sphere, Vector3 } from "three";

// Lofts' surface as the geometry it is drawn from, over the surface's own arrays, with the light it gives off where any
// Of its lofts glows or shines
export const createLoftSurfaceGeometry = ({
  bounds,
  colors,
  glows,
  indices,
  normals,
  positions,
  shineRims,
  shines,
}: LoftSurface): BufferGeometry => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  if (glows) geometry.setAttribute(GLOW_ATTRIBUTE, new BufferAttribute(glows, 3));
  if (shines) geometry.setAttribute(SHINE_ATTRIBUTE, new BufferAttribute(shines, 3));
  if (shineRims) geometry.setAttribute(SHINE_RIM_ATTRIBUTE, new BufferAttribute(shineRims, 4));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.boundingBox = new Box3(new Vector3(...bounds.min), new Vector3(...bounds.max));
  geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new Sphere());
  return geometry;
};
