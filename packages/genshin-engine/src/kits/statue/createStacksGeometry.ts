import type { StatueStack } from "#src/models/kits/statue/StatueStack";

import { computeSurfaceNormals } from "#src/kits/computeSurfaceNormals";
import { mergeGeometryParts } from "#src/kits/mergeGeometryParts";
import { computeStatueSurface } from "#src/kits/statue/computeStatueSurface";
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion } from "three";

// One stack turned onto its own axis and standing at its own place, each vertex in its section's colour
const createStackGeometry = ({
  position: [x = 0, y = 0, z = 0],
  rotation: [rotationX = 0, rotationY = 0, rotationZ = 0, rotationW = 1],
  sections,
}: StatueStack): BufferGeometry => {
  const { colors, indices, positions } = computeStatueSurface(sections);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.setAttribute("normal", new BufferAttribute(computeSurfaceNormals(positions, indices), 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  // Turned and moved in one pass over the vertices
  const rotation = new Quaternion(rotationX, rotationY, rotationZ, rotationW).normalize();
  return geometry.applyMatrix4(new Matrix4().makeRotationFromQuaternion(rotation).setPosition(x, y, z));
};
// A sculpted thing, such as a statue or a weapon, as its radial stacks in one geometry. The stacks are fitted from the
// Game's own meshes, so the silhouette is theirs and the surface is ours, its normals read off the surface itself and
// Its colour carried by its vertices
export const createStacksGeometry = (stacks: readonly StatueStack[]): BufferGeometry =>
  mergeGeometryParts(stacks.map((stack) => createStackGeometry(stack)));
