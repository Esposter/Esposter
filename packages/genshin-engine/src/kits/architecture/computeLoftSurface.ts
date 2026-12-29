import type { Loft } from "#src/models/kits/architecture/Loft";
import type { LoftPaint } from "#src/models/kits/architecture/LoftPaint";
import type { LoftSurface } from "#src/models/kits/architecture/LoftSurface";

import { LOFT_UP_NORMAL } from "#src/kits/architecture/constants";
import { getLoftFaceCount } from "#src/kits/architecture/getLoftFaceCount";
import { takeOne } from "#src/services/shared/takeOne";
import { Box3, Color, MathUtils, Quaternion, Vector3 } from "three";

const SIDE_CORNER_COUNT = 4;
const NONE = [0, 0, 0] as const;
// Writes one light of a corner's, passing from its loft's foot to its head by the corner's share of the way
const writeLight = (
  lights: Float32Array | undefined,
  offset: number,
  share: number,
  foot: readonly number[] = NONE,
  head: readonly number[] = NONE,
): void => {
  if (!lights) return;
  for (let channel = 0; channel < NONE.length; channel++)
    lights[offset + channel] = MathUtils.lerp(takeOne(foot, channel), takeOne(head, channel), share);
};
const getFaceColor = ({ color: sideColor, upColor }: LoftPaint, isUp: boolean): number =>
  isUp ? (upColor ?? sideColor) : sideColor;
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
  const isGlowing = isShining || lofts.some(({ glow, headPaint }) => glow ?? headPaint?.glow);
  const glows = isGlowing ? new Float32Array(vertexCount * 3) : undefined;
  const shines = isShining ? new Float32Array(vertexCount * 3) : undefined;
  const shineRims = isShining ? new Float32Array(vertexCount * 4) : undefined;
  const faceIndices = new Uint32Array(triangleCount);
  const indices = new Uint32Array(triangleCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const positions = new Float32Array(vertexCount * 3);
  // How far up its loft's axis each corner stands, from its foot to its head
  const axisShares = new Float32Array(vertexCount);
  const color = new Color();
  const footColor = new Color();
  const headColor = new Color();
  const corner = new Vector3();
  const normal = new Vector3();
  const rotation = new Quaternion();
  let vertex = 0;
  let triangle = 0;
  // Writes one corner of a loft, turned by the rotation the loft being written set
  const writeCorner = ({ outline, rings }: Loft, ring: number, side: number): void => {
    const [height, minX, minZ, maxX, maxZ] = takeOne(rings, ring);
    const [foot] = takeOne(rings, 0);
    const [head] = takeOne(rings, rings.length - 1);
    axisShares[vertex] = MathUtils.inverseLerp(foot, head, height);
    const [x, z] = takeOne(outline, side % outline.length);
    corner
      .set(minX + (maxX - minX) * x, height, minZ + (maxZ - minZ) * z)
      .applyQuaternion(rotation)
      .toArray(positions, vertex * 3);
    vertex++;
  };
  for (const [index, loft] of lofts.entries()) {
    const { headPaint = loft, outline, rings, shine } = loft;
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
      const isUp = normal.y > LOFT_UP_NORMAL;
      footColor.set(getFaceColor(loft, isUp));
      headColor.set(getFaceColor(headPaint, isUp));
      for (let cornerIndex = start; cornerIndex < vertex; cornerIndex++) {
        const share = takeOne(axisShares, cornerIndex);
        normal.toArray(normals, cornerIndex * 3);
        color.lerpColors(footColor, headColor, share).toArray(colors, cornerIndex * 3);
        writeLight(glows, cornerIndex * 3, share, loft.glow, headPaint.glow);
        writeLight(shines, cornerIndex * 3, share, shine?.color, headPaint.shine?.color);
        writeLight(shineRims, cornerIndex * 4, share, shine?.rimColor, headPaint.shine?.rimColor);
        if (shine) shineRims?.fill(shine.rimPower, cornerIndex * 4 + 3, cornerIndex * 4 + 4);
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
  const { max, min } = new Box3().setFromArray(positions);
  return {
    bounds: { max: max.toArray(), min: min.toArray() },
    colors,
    faceIndices,
    ...(glows && { glows }),
    indices,
    normals,
    positions,
    ...(shines && shineRims && { shineRims, shines }),
  };
};
