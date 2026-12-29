import type { HaloGroup } from "#src/models/atmosphere/HaloGroup";

import {
  BEAM_HALF_WIDTHS,
  BEAM_HEAD_SHARE,
  BEAM_LENGTH,
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_FADE_ATTRIBUTE,
  HALO_RADIUS,
  HALO_RIGHT_ATTRIBUTE,
  HALO_SOFTNESS_ATTRIBUTE,
  HALO_UP_ATTRIBUTE,
} from "#src/atmosphere/constants";
import { BufferGeometry, Float32BufferAttribute, Quaternion, Vector3 } from "three";

interface HaloShape {
  // Each quad's corners round it, in shares of the ways to its right and its top
  corners: readonly (readonly [x: number, y: number])[];
  // Where the corners are counted from, in the halo's own frame at a scale of one
  origin: Vector3;
  // The way to each quad's right edge
  rights: readonly Vector3[];
  up: Vector3;
}
const DISC_SHAPE: HaloShape = {
  corners: [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ],
  origin: new Vector3(),
  rights: [new Vector3(HALO_RADIUS, 0, 0)],
  up: new Vector3(0, HALO_RADIUS, 0),
};
// A ray hangs from its head, so its corners are counted from its foot
const BEAM_SHAPE: HaloShape = {
  corners: [
    [-1, 0],
    [1, 0],
    [BEAM_HEAD_SHARE, 1],
    [-BEAM_HEAD_SHARE, 1],
  ],
  origin: new Vector3(0, -BEAM_LENGTH, 0),
  rights: BEAM_HALF_WIDTHS.map((width, axis) => new Vector3().setComponent(axis * 2, width)),
  up: new Vector3(0, BEAM_LENGTH, 0),
};
// The halos of one kind as one geometry: a quad for each disc, and two that cross for each ray. A corner is held at its
// Halo's origin with the way to the quad's right and top edges beside it, so the material spreads the quad: in its own
// Plane, or, for a disc that faces the camera, in the screen's by their lengths. Every corner carries its halo's own
// Light and fades, but for a disc that faces the camera, which is never seen edge on and so never fades as it would be
export const createHaloGeometry = ({ halos, material }: HaloGroup): BufferGeometry => {
  const centres: number[] = [];
  const colors: number[] = [];
  const corners: number[] = [];
  const fades: number[] = [];
  const indices: number[] = [];
  const rights: number[] = [];
  const softnesses: number[] = [];
  const ups: number[] = [];
  const { corners: shapeCorners, origin, rights: shapeRights, up: shapeUp } = material.beam ? BEAM_SHAPE : DISC_SHAPE;
  const centre = new Vector3();
  const right = new Vector3();
  const rotation = new Quaternion();
  const size = new Vector3();
  const up = new Vector3();
  for (const {
    color,
    depthFade,
    edgeFade,
    edgePower,
    hazeShare,
    nearFade,
    opacity,
    position,
    rotation: turn,
    scale,
    sizeFade,
  } of halos) {
    if (material.isFacing) rotation.identity();
    else rotation.fromArray(turn);
    size.fromArray(scale);
    centre.fromArray(position).add(up.copy(origin).multiply(size).applyQuaternion(rotation));
    up.copy(shapeUp).multiply(size).applyQuaternion(rotation);
    for (const shapeRight of shapeRights) {
      right.copy(shapeRight).multiply(size).applyQuaternion(rotation);
      const first = centres.length / 3;
      for (const corner of shapeCorners) {
        centres.push(centre.x, centre.y, centre.z);
        colors.push(...color, opacity);
        corners.push(...corner);
        fades.push(nearFade.start, nearFade.length, sizeFade.start, sizeFade.length);
        rights.push(right.x, right.y, right.z);
        softnesses.push(depthFade, material.isFacing ? 0 : edgeFade, hazeShare, edgePower);
        ups.push(up.x, up.y, up.z);
      }
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(centres, 3));
  geometry.setAttribute(HALO_COLOR_ATTRIBUTE, new Float32BufferAttribute(colors, 4));
  geometry.setAttribute(HALO_CORNER_ATTRIBUTE, new Float32BufferAttribute(corners, 2));
  geometry.setAttribute(HALO_FADE_ATTRIBUTE, new Float32BufferAttribute(fades, 4));
  geometry.setAttribute(HALO_RIGHT_ATTRIBUTE, new Float32BufferAttribute(rights, 3));
  geometry.setAttribute(HALO_SOFTNESS_ATTRIBUTE, new Float32BufferAttribute(softnesses, 4));
  geometry.setAttribute(HALO_UP_ATTRIBUTE, new Float32BufferAttribute(ups, 3));
  geometry.setIndex(indices);
  return geometry;
};
