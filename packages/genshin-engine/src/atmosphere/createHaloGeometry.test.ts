import type { DistanceFade } from "#src/models/atmosphere/DistanceFade";
import type { Halo } from "#src/models/atmosphere/Halo";
import type { HaloBeam } from "#src/models/atmosphere/HaloBeam";

import { HALO_ENDLESS_FADE, HALO_RADIUS } from "#src/atmosphere/constants";
import { createHaloGeometry } from "#src/atmosphere/createHaloGeometry";
import { HaloAttribute } from "#src/models/atmosphere/HaloAttribute";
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

    const geometry = createHaloGeometry([{ halos: [halo, halo], material: {} }]);

    expect(geometry.getIndex()?.count).toBe(12);
    expect(new Vector3().fromBufferAttribute(geometry.getAttribute(HaloAttribute.Position), 7).toArray()).toStrictEqual(
      [1, 2, 3],
    );
  });

  test("turns a halo that stands as it is placed, and never one that faces the camera", () => {
    expect.hasAssertions();

    const halos = [{ ...halo, rotation }];
    const [placed, facing] = [{}, { isFacing: true }].map((material) =>
      createHaloGeometry([{ halos, material }]).getAttribute(HaloAttribute.Right),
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
      createHaloGeometry([{ halos, material }]).getAttribute(HaloAttribute.Softness).getY(0),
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
    const geometry = createHaloGeometry([{ halos: [halo, other], material: {} }]);
    const readHalo = (name: HaloAttribute, index: number): number[] => {
      const values = geometry.getAttribute(name);
      const corner = index * 4;
      return [values.getX(corner), values.getY(corner), values.getZ(corner), values.getW(corner)];
    };

    expect(readHalo(HaloAttribute.Color, 0)).toStrictEqual([1, 1, 1, 1]);
    expect(readHalo(HaloAttribute.Color, 1)).toStrictEqual([2, 0.5, 0.25, 0.125]);
    expect(readHalo(HaloAttribute.Fade, 1)).toStrictEqual([5, 6, 7, 8]);
    expect(readHalo(HaloAttribute.Softness, 1)).toStrictEqual([3, 4, 0.5, 0.6].map((value) => Math.fround(value)));
  });

  test("draws a ray as two sheets that cross along it, hung from its head and narrowing toward it", () => {
    expect.hasAssertions();

    const beam: HaloBeam = { baseLight: 1, rampOffset: 0, rampScale: 1, streakLight: 1, streakScale: 1 };
    const geometry = createHaloGeometry([{ halos: [{ ...halo, scale: [1, 10, 1] }], material: { beam } }]);
    const read = (name: HaloAttribute, vertex: number): Vector3 =>
      new Vector3().fromBufferAttribute(geometry.getAttribute(name), vertex);
    const [right, otherRight] = [0, 4].map((vertex) => read(HaloAttribute.Right, vertex));
    assert.exists(right);
    assert.exists(otherRight);

    expect(geometry.getIndex()?.count).toBe(12);
    expect(read(HaloAttribute.Position, 0).add(read(HaloAttribute.Up, 0)).toArray()).toStrictEqual([1, 2, 3]);
    expect(right.dot(otherRight)).toBe(0);
    expect(geometry.getAttribute(HaloAttribute.Corner).getX(2)).toBeLessThan(1);
  });

  test("draws halos of every kind together, each as its own kind is", () => {
    expect.hasAssertions();

    const farFade: DistanceFade = { length: 2, start: 1 };
    const geometry = createHaloGeometry(
      [{ isCovering: true }, { farFade, isFacing: true }].map((material) => ({ halos: [halo], material })),
    );
    const [kinds, farFades] = [HaloAttribute.Kind, HaloAttribute.FarFade].map((name) => geometry.getAttribute(name));
    assert.exists(kinds);
    assert.exists(farFades);

    expect([0, 4].map((vertex) => new Vector3().fromBufferAttribute(kinds, vertex).toArray())).toStrictEqual([
      [0, 1, 0],
      [0, 0, 1],
    ]);
    expect([0, 4].map((vertex) => farFades.getX(vertex))).toStrictEqual([HALO_ENDLESS_FADE.start, farFade.start]);
  });
});
