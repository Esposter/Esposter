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
import { writeQuadIndices } from "#src/kits/writeQuadIndices";
import { HaloAttribute } from "#src/models/atmosphere/HaloAttribute";
import {
  BufferAttribute,
  BufferGeometry,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  Quaternion,
  Vector3,
} from "three";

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
  const quadCount = haloGroups.reduce(
    (sum, { halos, material: { beam } }) => sum + halos.length * (beam ? BEAM_SHAPE : DISC_SHAPE).rights.length,
    0,
  );
  const indices = new Uint32Array(quadCount * 6);
  const stride = Object.values(HaloAttributeSizeMap).reduce((sum, size) => sum + size, 0);
  const buffer = new InterleavedBuffer(new Float32Array(quadCount * 4 * stride), stride);
  const geometry = new BufferGeometry();
  let offset = 0;
  for (const attribute of HALO_ATTRIBUTES) {
    const attributeSize = HaloAttributeSizeMap[attribute];
    geometry.setAttribute(attribute, new InterleavedBufferAttribute(buffer, attributeSize, offset));
    offset += attributeSize;
  }
  geometry.setIndex(new BufferAttribute(indices, 1));
  const beams = geometry.getAttribute(HaloAttribute.Beam);
  const colors = geometry.getAttribute(HaloAttribute.Color);
  const cornerPlaces = geometry.getAttribute(HaloAttribute.Corner);
  const fades = geometry.getAttribute(HaloAttribute.Fade);
  const farFades = geometry.getAttribute(HaloAttribute.FarFade);
  const kinds = geometry.getAttribute(HaloAttribute.Kind);
  const positions = geometry.getAttribute(HaloAttribute.Position);
  const quadRights = geometry.getAttribute(HaloAttribute.Right);
  const softnesses = geometry.getAttribute(HaloAttribute.Softness);
  const streakScales = geometry.getAttribute(HaloAttribute.StreakScale);
  const quadUps = geometry.getAttribute(HaloAttribute.Up);
  const centre = new Vector3();
  const right = new Vector3();
  const rotation = new Quaternion();
  const size = new Vector3();
  const up = new Vector3();
  let quad = 0;
  let vertex = 0;
  for (const {
    halos,
    material: { beam, farFade = HALO_ENDLESS_FADE, isCovering, isFacing },
  } of haloGroups) {
    const { corners, origin, rights, up: shapeUp } = beam ? BEAM_SHAPE : DISC_SHAPE;
    const { baseLight, rampOffset, rampScale, streakLight, streakScale } = beam ?? NO_BEAM;
    for (const {
      color: [red, green, blue],
      depthFade,
      edgeFade,
      edgePower,
      hazeShare,
      nearFade,
      opacity,
      position,
      rotation: haloRotation,
      scale,
      sizeFade,
    } of halos) {
      if (isFacing) rotation.identity();
      else rotation.fromArray(haloRotation);
      size.fromArray(scale);
      centre.fromArray(position).add(up.copy(origin).multiply(size).applyQuaternion(rotation));
      up.copy(shapeUp).multiply(size).applyQuaternion(rotation);
      for (const shapeRight of rights) {
        right.copy(shapeRight).multiply(size).applyQuaternion(rotation);
        writeQuadIndices(indices, quad * 6, vertex);
        for (const [x, y] of corners) {
          beams.setXYZW(vertex, baseLight, rampOffset, rampScale, streakLight);
          colors.setXYZW(vertex, red, green, blue, opacity);
          cornerPlaces.setXY(vertex, x, y);
          fades.setXYZW(vertex, nearFade.start, nearFade.length, sizeFade.start, sizeFade.length);
          farFades.setXY(vertex, farFade.start, farFade.length);
          kinds.setXYZ(vertex, beam ? 1 : 0, isCovering ? 1 : 0, isFacing ? 1 : 0);
          positions.setXYZ(vertex, centre.x, centre.y, centre.z);
          quadRights.setXYZ(vertex, right.x, right.y, right.z);
          softnesses.setXYZW(vertex, depthFade, isFacing ? 0 : edgeFade, hazeShare, edgePower);
          streakScales.setX(vertex, streakScale);
          quadUps.setXYZ(vertex, up.x, up.y, up.z);
          vertex++;
        }
        quad++;
      }
    }
  }
  return geometry;
};
