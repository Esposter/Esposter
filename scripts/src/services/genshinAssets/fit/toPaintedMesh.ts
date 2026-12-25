import type { PaintedMesh } from "#src/models/genshinAssets/fit/PaintedMesh";
import type { StatueStack } from "genshin-engine";

import { computeStatueSurface } from "genshin-engine";
import { Box3, Color, Quaternion, SRGBColorSpace, Vector3 } from "three";

// Stacks drawn as the kit draws them, with each face in the mean of its corners' colours, moved and scaled so their
// Bounds are centred on the origin and a unit along their longest side
export const toPaintedMesh = (stacks: readonly StatueStack[]): PaintedMesh => {
  const vertices: Vector3[] = [];
  const vertexColours: Color[] = [];
  const faces: number[] = [];
  for (const { position, rotation, sections } of stacks) {
    const { colors, indices, positions } = computeStatueSurface(sections);
    const [foot, turn] = [new Vector3(...position), new Quaternion(...rotation)];
    const offset = vertices.length;
    for (let index = 0; index < positions.length; index += 3) {
      vertices.push(new Vector3().fromArray(positions, index).applyQuaternion(turn).add(foot));
      vertexColours.push(new Color().fromArray(colors, index));
    }
    for (const index of indices) faces.push(offset + index);
  }
  const box = new Box3().setFromPoints(vertices);
  const middle = box.getCenter(new Vector3());
  const { x, y, z } = box.getSize(new Vector3());
  const longest = Math.max(x, y, z);
  const colour = new Color();
  const colours = new Float32Array(faces.length);
  for (let face = 0; face < faces.length; face += 3) {
    colour.setRGB(0, 0, 0);
    for (const vertex of faces.slice(face, face + 3)) colour.add(vertexColours[vertex] ?? colour);
    colour.multiplyScalar(1 / 3).getRGB(colour, SRGBColorSpace);
    colour.toArray(colours, face);
  }
  return {
    colours,
    faces: Uint32Array.from(faces),
    vertices: Float32Array.from(vertices.flatMap((vertex) => vertex.sub(middle).divideScalar(longest).toArray())),
  };
};
