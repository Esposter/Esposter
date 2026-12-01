import type { DisplaySample } from "#src/models/genshinParity/display/DisplaySample";
import type { Vector } from "#src/models/shared/Vector";

import { toneMapGenshin } from "genshin-engine";
import { Matrix3, Vector3 } from "three";
import { describe } from "vitest";

// A sun and a sky of their own colours, mixed in each pixel's own shares over albedos of their own, which the display
// Tests light a scene with
export const SUN: Vector = [1, 0.8, 0.5];
export const SKY: Vector = [0.3, 0.5, 1];
export const ALBEDOS: Vector[] = [
  [0.5, 0.4, 0.3],
  [0.2, 0.6, 0.4],
  [0.7, 0.3, 0.6],
];
export const SHARES: [number, number][] = [
  [0, 1],
  [1, 0.2],
  [3, 0.5],
];
// The samples those constants mix, each carried through the balance before the display tone-maps it
export const mixSamples = (balance = new Matrix3()): DisplaySample[] =>
  ALBEDOS.flatMap((albedo) =>
    SHARES.map(([sunShare, skyShare]) => {
      const { x, y, z } = new Vector3(
        ...albedo.map((value, channel) => value * (sunShare * (SUN[channel] ?? 0) + skyShare * (SKY[channel] ?? 0))),
      ).applyMatrix3(balance);
      return { albedo, display: toneMapGenshin([x, y, z]) };
    }),
  );

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("constants");
