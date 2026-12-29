import type { HaloGroup } from "#src/models/atmosphere/HaloGroup";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_FADE_ATTRIBUTE,
  HALO_RADIUS,
  HALO_RIGHT_ATTRIBUTE,
  HALO_SOFTNESS_ATTRIBUTE,
  HALO_UP_ATTRIBUTE,
} from "#src/atmosphere/constants";
import { BufferGeometry, Float32BufferAttribute, Quaternion, Vector3 } from "three";

// A disc's quad, corner by corner round it, in shares of its radius
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const;
// The halos of one kind as one geometry of a quad each. A corner is held at its halo's centre with the way to the
// Disc's right and top edges beside it, so the material spreads the quad: in the disc's own plane, or, for one that
// Faces the camera, in the screen's by their lengths. Every corner carries its halo's own light and fades, but for one
// That faces the camera, which is never seen edge on and so never fades as it would be
export const createHaloGeometry = ({ halos, material }: HaloGroup): BufferGeometry => {
  const centres: number[] = [];
  const colors: number[] = [];
  const corners: number[] = [];
  const fades: number[] = [];
  const indices: number[] = [];
  const rights: number[] = [];
  const softnesses: number[] = [];
  const ups: number[] = [];
  const right = new Vector3();
  const rotation = new Quaternion();
  const up = new Vector3();
  for (const [
    index,
    { color, depthFade, edgeFade, hazeShare, nearFade, opacity, position, rotation: turn, scale, sizeFade },
  ] of halos.entries()) {
    if (material.isFacing) rotation.identity();
    else rotation.fromArray(turn);
    right.set(HALO_RADIUS * scale[0], 0, 0).applyQuaternion(rotation);
    up.set(0, HALO_RADIUS * scale[1], 0).applyQuaternion(rotation);
    for (const corner of CORNERS) {
      centres.push(...position);
      colors.push(...color, opacity);
      corners.push(...corner);
      fades.push(nearFade.start, nearFade.length, sizeFade.start, sizeFade.length);
      rights.push(right.x, right.y, right.z);
      softnesses.push(depthFade, material.isFacing ? 0 : edgeFade, hazeShare);
      ups.push(up.x, up.y, up.z);
    }
    const first = index * CORNERS.length;
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(centres, 3));
  geometry.setAttribute(HALO_COLOR_ATTRIBUTE, new Float32BufferAttribute(colors, 4));
  geometry.setAttribute(HALO_CORNER_ATTRIBUTE, new Float32BufferAttribute(corners, 2));
  geometry.setAttribute(HALO_FADE_ATTRIBUTE, new Float32BufferAttribute(fades, 4));
  geometry.setAttribute(HALO_RIGHT_ATTRIBUTE, new Float32BufferAttribute(rights, 3));
  geometry.setAttribute(HALO_SOFTNESS_ATTRIBUTE, new Float32BufferAttribute(softnesses, 3));
  geometry.setAttribute(HALO_UP_ATTRIBUTE, new Float32BufferAttribute(ups, 3));
  geometry.setIndex(indices);
  return geometry;
};
