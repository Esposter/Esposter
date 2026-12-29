import type { Halo } from "#src/models/atmosphere/Halo";
import type { HaloBeam } from "#src/models/atmosphere/HaloBeam";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_FADE_ATTRIBUTE,
  HALO_RADIUS,
  HALO_RIGHT_ATTRIBUTE,
  HALO_SOFTNESS_ATTRIBUTE,
  HALO_UP_ATTRIBUTE,
} from "#src/atmosphere/constants";
import { createHaloGeometry } from "#src/atmosphere/createHaloGeometry";
import { Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";

describe(createHaloGeometry, () => {
  const halo: Halo = {
    color: [1, 1, 1],
    depthFade: 0,
    edgeFade: 0,
    edgePower: 1,
    hazeShare: 0,
    nearFade: { length: 0, start: 0 },
    opacity: 1,
    position: [1, 2, 3],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
    sizeFade: { length: 0, start: 0 },
  };
  // A quarter turn about the height, which turns a disc's right edge away from the camera's
  const rotation: Halo["rotation"] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];

  test("draws a halo as one quad round its place", () => {
    expect.hasAssertions();

    const geometry = createHaloGeometry({ halos: [halo, halo], material: {} });

    expect(geometry.getIndex()?.count).toBe(12);
    expect(new Vector3().fromBufferAttribute(geometry.getAttribute("position"), 7).toArray()).toStrictEqual([1, 2, 3]);
  });

  test("turns a halo that stands as it is placed, and never one that faces the camera", () => {
    expect.hasAssertions();

    const halos = [{ ...halo, rotation }];
    const [placed, facing] = [{}, { isFacing: true }].map((material) =>
      createHaloGeometry({ halos, material }).getAttribute(HALO_RIGHT_ATTRIBUTE),
    );
    assert.exists(placed);
    assert.exists(facing);

    expect(new Vector3().fromBufferAttribute(placed, 0).z).toBeCloseTo(-HALO_RADIUS);
    expect(new Vector3().fromBufferAttribute(facing, 0).x).toBeCloseTo(HALO_RADIUS);
  });

  test("fades a halo seen edge on, and never one that faces the camera", () => {
    expect.hasAssertions();

    const halos = [{ ...halo, edgeFade: 1 }];
    const edgeFades = [{}, { isFacing: true }].map((material) =>
      createHaloGeometry({ halos, material }).getAttribute(HALO_SOFTNESS_ATTRIBUTE).getY(0),
    );

    expect(edgeFades).toStrictEqual([1, 0]);
  });

  test("lights and fades each halo of a kind by its own measure", () => {
    expect.hasAssertions();

    const other: Halo = {
      ...halo,
      color: [2, 0.5, 0.25],
      depthFade: 3,
      edgeFade: 4,
      edgePower: 0.6,
      hazeShare: 0.5,
      nearFade: { length: 6, start: 5 },
      opacity: 0.125,
      sizeFade: { length: 8, start: 7 },
    };
    const geometry = createHaloGeometry({ halos: [halo, other], material: {} });
    const readHalo = (name: string, index: number): number[] => {
      const { array, itemSize } = geometry.getAttribute(name);
      return [...array].slice(index * 4 * itemSize, (index * 4 + 1) * itemSize);
    };

    expect(readHalo(HALO_COLOR_ATTRIBUTE, 0)).toStrictEqual([1, 1, 1, 1]);
    expect(readHalo(HALO_COLOR_ATTRIBUTE, 1)).toStrictEqual([2, 0.5, 0.25, 0.125]);
    expect(readHalo(HALO_FADE_ATTRIBUTE, 1)).toStrictEqual([5, 6, 7, 8]);
    expect(readHalo(HALO_SOFTNESS_ATTRIBUTE, 1)).toStrictEqual([3, 4, 0.5, 0.6].map((value) => Math.fround(value)));
  });

  test("draws a ray as two sheets that cross along it, hung from its head and narrowing toward it", () => {
    expect.hasAssertions();

    const beam: HaloBeam = { baseLight: 1, rampOffset: 0, rampScale: 1, streakLight: 1, streakScale: 1 };
    const geometry = createHaloGeometry({ halos: [{ ...halo, scale: [1, 10, 1] }], material: { beam } });
    const read = (name: string, vertex: number): Vector3 =>
      new Vector3().fromBufferAttribute(geometry.getAttribute(name), vertex);
    const [right, otherRight] = [0, 4].map((vertex) => read(HALO_RIGHT_ATTRIBUTE, vertex));
    assert.exists(right);
    assert.exists(otherRight);

    expect(geometry.getIndex()?.count).toBe(12);
    expect(read("position", 0).add(read(HALO_UP_ATTRIBUTE, 0)).toArray()).toStrictEqual([1, 2, 3]);
    expect(right.dot(otherRight)).toBe(0);
    expect(geometry.getAttribute(HALO_CORNER_ATTRIBUTE).getX(2)).toBeLessThan(1);
  });
});
