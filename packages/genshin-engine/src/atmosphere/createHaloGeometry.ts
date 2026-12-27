import type { Halo } from "#src/models/atmosphere/Halo";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_FACING_ATTRIBUTE,
  HALO_MIST_ATTRIBUTE,
  HALO_MIST_STRENGTH,
  HALO_RADIUS,
  HALO_RIGHT_ATTRIBUTE,
  HALO_STRENGTH_RADIUS,
  HALO_UP_ATTRIBUTE,
} from "#src/atmosphere/constants";
import { BufferGeometry, Color, Float32BufferAttribute, Quaternion, Vector3 } from "three";

// A disc's quad, corner by corner round it, in shares of its radius
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const;
// Halos as one geometry of a quad each. A corner is held at its halo's centre with the way to the disc's right and top
// Edges beside it, so the material spreads the quad: in the disc's own plane, or, for one that faces the camera, in the
// Screen's by their lengths. A wide halo is as much fainter as it is wide past `HALO_STRENGTH_RADIUS`, so one hung over
// A whole street lights it no more than a lamp's does its post
export const createHaloGeometry = (halos: readonly Halo[]): BufferGeometry => {
  const centres: number[] = [];
  const colors: number[] = [];
  const corners: number[] = [];
  const facings: number[] = [];
  const indices: number[] = [];
  const mists: number[] = [];
  const rights: number[] = [];
  const ups: number[] = [];
  const color = new Color();
  const right = new Vector3();
  const rotation = new Quaternion();
  const up = new Vector3();
  for (const [index, halo] of halos.entries()) {
    const width = HALO_RADIUS * halo.scale[0];
    const height = HALO_RADIUS * halo.scale[1];
    if (halo.isFacing) rotation.identity();
    else rotation.fromArray(halo.rotation);
    right.set(width, 0, 0).applyQuaternion(rotation);
    up.set(0, height, 0).applyQuaternion(rotation);
    const isMist = halo.color === undefined;
    color.setHex(halo.color ?? 0);
    const strength = isMist ? HALO_MIST_STRENGTH : Math.min(1, HALO_STRENGTH_RADIUS / Math.max(width, height));
    for (const corner of CORNERS) {
      centres.push(...halo.position);
      colors.push(color.r, color.g, color.b, strength);
      corners.push(...corner);
      facings.push(halo.isFacing ? 1 : 0);
      mists.push(isMist ? 1 : 0);
      rights.push(right.x, right.y, right.z);
      ups.push(up.x, up.y, up.z);
    }
    const first = index * CORNERS.length;
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(centres, 3));
  geometry.setAttribute(HALO_COLOR_ATTRIBUTE, new Float32BufferAttribute(colors, 4));
  geometry.setAttribute(HALO_CORNER_ATTRIBUTE, new Float32BufferAttribute(corners, 2));
  geometry.setAttribute(HALO_FACING_ATTRIBUTE, new Float32BufferAttribute(facings, 1));
  geometry.setAttribute(HALO_MIST_ATTRIBUTE, new Float32BufferAttribute(mists, 1));
  geometry.setAttribute(HALO_RIGHT_ATTRIBUTE, new Float32BufferAttribute(rights, 3));
  geometry.setAttribute(HALO_UP_ATTRIBUTE, new Float32BufferAttribute(ups, 3));
  geometry.setIndex(indices);
  return geometry;
};
