import type { HaloBeam } from "#src/models/atmosphere/HaloBeam";
import type { HaloGroup } from "#src/models/atmosphere/HaloGroup";

import {
  BEAM_HALF_WIDTHS,
  BEAM_HEAD_SHARE,
  BEAM_LENGTH,
  HALO_ENDLESS_FADE,
  HALO_RADIUS,
} from "#src/atmosphere/constants";
import { HaloAttributeSizeMap } from "#src/atmosphere/HaloAttributeSizeMap";
import { HaloAttribute } from "#src/models/atmosphere/HaloAttribute";
import { BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Quaternion, Vector3 } from "three";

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
// What a halo that is no ray holds of a ray's light
const NO_BEAM: HaloBeam = { baseLight: 0, rampOffset: 0, rampScale: 0, streakLight: 0, streakScale: 0 };
const HALO_ATTRIBUTES = Object.values(HaloAttribute);
// Halos of every kind as one geometry: a quad for each disc, and two that cross for each ray. A corner is held at its
// Halo's origin with the way to the quad's right and top edges beside it, so the material spreads the quad: in its own
// Plane, or, for a disc that faces the camera, in the screen's by their lengths. Every corner carries its halo's own
// Light and fades and its kind's own measures, all in one buffer, since the GPU takes only a few. A disc that faces the
// Camera is never seen edge on, and so never fades as it would be
export const createHaloGeometry = (haloGroups: readonly HaloGroup[]): BufferGeometry => {
  const indices: number[] = [];
  const vertices: number[] = [];
  const stride = Object.values(HaloAttributeSizeMap).reduce((sum, size) => sum + size, 0);
  const centre = new Vector3();
  const right = new Vector3();
  const rotation = new Quaternion();
  const size = new Vector3();
  const up = new Vector3();
  for (const {
    halos,
    material: { beam, farFade = HALO_ENDLESS_FADE, isCovering, isFacing },
  } of haloGroups) {
    const { corners, origin, rights, up: shapeUp } = beam ? BEAM_SHAPE : DISC_SHAPE;
    const { baseLight, rampOffset, rampScale, streakLight, streakScale } = beam ?? NO_BEAM;
    const kind = [beam, isCovering, isFacing].map((flag) => (flag ? 1 : 0));
    for (const halo of halos) {
      if (isFacing) rotation.identity();
      else rotation.fromArray(halo.rotation);
      size.fromArray(halo.scale);
      centre.fromArray(halo.position).add(up.copy(origin).multiply(size).applyQuaternion(rotation));
      up.copy(shapeUp).multiply(size).applyQuaternion(rotation);
      for (const shapeRight of rights) {
        right.copy(shapeRight).multiply(size).applyQuaternion(rotation);
        const first = vertices.length / stride;
        for (const corner of corners) {
          const attributeValues: Record<HaloAttribute, readonly number[]> = {
            [HaloAttribute.Beam]: [baseLight, rampOffset, rampScale, streakLight],
            [HaloAttribute.Color]: [...halo.color, halo.opacity],
            [HaloAttribute.Corner]: corner,
            [HaloAttribute.Fade]: [
              halo.nearFade.start,
              halo.nearFade.length,
              halo.sizeFade.start,
              halo.sizeFade.length,
            ],
            [HaloAttribute.FarFade]: [farFade.start, farFade.length],
            [HaloAttribute.Kind]: kind,
            [HaloAttribute.Position]: centre.toArray(),
            [HaloAttribute.Right]: right.toArray(),
            [HaloAttribute.Softness]: [halo.depthFade, isFacing ? 0 : halo.edgeFade, halo.hazeShare, halo.edgePower],
            [HaloAttribute.StreakScale]: [streakScale],
            [HaloAttribute.Up]: up.toArray(),
          };
          for (const attribute of HALO_ATTRIBUTES) vertices.push(...attributeValues[attribute]);
        }
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
      }
    }
  }
  const buffer = new InterleavedBuffer(new Float32Array(vertices), stride);
  const geometry = new BufferGeometry();
  let offset = 0;
  for (const attribute of HALO_ATTRIBUTES) {
    const attributeSize = HaloAttributeSizeMap[attribute];
    geometry.setAttribute(attribute, new InterleavedBufferAttribute(buffer, attributeSize, offset));
    offset += attributeSize;
  }
  geometry.setIndex(indices);
  return geometry;
};
