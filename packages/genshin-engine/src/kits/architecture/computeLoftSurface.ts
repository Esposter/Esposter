import type { Loft } from "#src/models/kits/architecture/Loft";
import type { LoftSurface } from "#src/models/kits/architecture/LoftSurface";

import { LOFT_UP_NORMAL } from "#src/kits/architecture/constants";
import { getLoftFaceCount } from "#src/kits/architecture/getLoftFaceCount";
import { takeOne } from "#src/services/shared/takeOne";
import { Color, Quaternion, Vector3 } from "three";

const SIDE_CORNER_COUNT = 4;
// The surface of a set of lofts, every drawn face of every loft written in order into one set of arrays sized once
export const computeLoftSurface = (lofts: readonly Loft[]): LoftSurface => {
  let vertexCount = 0;
  let triangleCount = 0;
  const loftFaces = lofts.map((loft) => {
    const faceCount = getLoftFaceCount(loft);
    const faces = loft.faces ?? Array.from({ length: faceCount }, (_face, face) => face);
    for (const face of faces) {
      const cornerCount = face < faceCount - 2 ? SIDE_CORNER_COUNT : loft.outline.length;
      vertexCount += cornerCount;
      triangleCount += cornerCount - 2;
    }
    return faces;
  });
  const colors = new Float32Array(vertexCount * 3);
  const isShining = lofts.some(({ shine }) => shine);
  // Lofts that shine are drawn by one material that adds what they glow with too, as a lamp's glass does both
  const isGlowing = isShining || lofts.some(({ glow }) => glow);
  const glows = isGlowing ? new Float32Array(vertexCount * 3) : undefined;
  const shines = isShining ? new Float32Array(vertexCount * 3) : undefined;
  const shineRims = isShining ? new Float32Array(vertexCount * 4) : undefined;
  const faceIndices = new Uint32Array(triangleCount);
  const indices = new Uint32Array(triangleCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const positions = new Float32Array(vertexCount * 3);
  const color = new Color();
  const corner = new Vector3();
  const normal = new Vector3();
  const rotation = new Quaternion();
  let vertex = 0;
  let triangle = 0;
  // Writes one corner of a loft, turned by the rotation the loft being written set
  const writeCorner = ({ outline, rings }: Loft, ring: number, side: number): void => {
    const [height, minX, minZ, maxX, maxZ] = takeOne(rings, ring);
    const [x, z] = takeOne(outline, side % outline.length);
    corner
      .set(minX + (maxX - minX) * x, height, minZ + (maxZ - minZ) * z)
      .applyQuaternion(rotation)
      .toArray(positions, vertex * 3);
    vertex++;
  };
  for (const [index, loft] of lofts.entries()) {
    const { glow, outline, rings, shine } = loft;
    const cornerCount = outline.length;
    const sideCount = getLoftFaceCount(loft) - 2;
    rotation.fromArray(loft.rotation).normalize();
    for (const face of takeOne(loftFaces, index)) {
      const start = vertex;
      if (face < sideCount) {
        const ring = Math.floor(face / cornerCount);
        const side = face % cornerCount;
        writeCorner(loft, ring, side);
        writeCorner(loft, ring, side + 1);
        writeCorner(loft, ring + 1, side + 1);
        writeCorner(loft, ring + 1, side);
      } else {
        const isHead = face > sideCount;
        for (let side = 0; side < cornerCount; side++)
          writeCorner(loft, isHead ? rings.length - 1 : 0, isHead ? side : cornerCount - 1 - side);
      }
      // A face's normal is its corners' area vector (Newell's), which holds for a side whose ring has closed to a point
      normal.set(0, 0, 0);
      const count = vertex - start;
      for (let offset = 0; offset < count; offset++) {
        const from = (start + offset) * 3;
        const to = (start + ((offset + 1) % count)) * 3;
        const [fromX, fromY, fromZ] = [
          takeOne(positions, from),
          takeOne(positions, from + 1),
          takeOne(positions, from + 2),
        ];
        const [toX, toY, toZ] = [takeOne(positions, to), takeOne(positions, to + 1), takeOne(positions, to + 2)];
        normal.x += (fromY - toY) * (fromZ + toZ);
        normal.y += (fromZ - toZ) * (fromX + toX);
        normal.z += (fromX - toX) * (fromY + toY);
      }
      normal.normalize();
      color.set(normal.y > LOFT_UP_NORMAL ? (loft.upColor ?? loft.color) : loft.color);
      for (let offset = 0; offset < count; offset++) {
        normal.toArray(normals, (start + offset) * 3);
        color.toArray(colors, (start + offset) * 3);
        if (glow) glows?.set(glow, (start + offset) * 3);
        if (shine) {
          shines?.set(shine.color, (start + offset) * 3);
          shineRims?.set(shine.rimColor, (start + offset) * 4);
          shineRims?.fill(shine.rimPower, (start + offset) * 4 + 3, (start + offset) * 4 + 4);
        }
      }
      for (let offset = 1; offset + 1 < count; offset++) {
        indices[triangle * 3] = start;
        indices[triangle * 3 + 1] = start + offset;
        indices[triangle * 3 + 2] = start + offset + 1;
        faceIndices[triangle] = face;
        triangle++;
      }
    }
  }
  return {
    colors,
    faceIndices,
    ...(glows && { glows }),
    indices,
    normals,
    positions,
    ...(shines && shineRims && { shineRims, shines }),
  };
};
