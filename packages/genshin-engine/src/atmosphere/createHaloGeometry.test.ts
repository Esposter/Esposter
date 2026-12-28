import type { Halo } from "#src/models/atmosphere/Halo";
import type { HaloMaterial } from "#src/models/atmosphere/HaloMaterial";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_MIST_ATTRIBUTE,
  HALO_MIST_STRENGTH,
  HALO_RADIUS,
  HALO_RIGHT_ATTRIBUTE,
  HALO_STRENGTH_RADIUS,
} from "#src/atmosphere/constants";
import { createHaloGeometry } from "#src/atmosphere/createHaloGeometry";
import { Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";

describe(createHaloGeometry, () => {
  const halo: Halo = { color: 0xffffff, position: [1, 2, 3], rotation: [0, 0, 0, 1], scale: [1, 1, 1] };
  const material: HaloMaterial = { depthFade: 1, nearFade: { length: 1, start: 0 } };
  // A quarter turn about the height, which turns a disc's right edge away from the camera's
  const rotation: Halo["rotation"] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];

  test("draws a halo as one quad round its place", () => {
    expect.hasAssertions();

    const geometry = createHaloGeometry({ halos: [halo, halo], material });

    expect(geometry.getIndex()?.count).toBe(12);
    expect(new Vector3().fromBufferAttribute(geometry.getAttribute("position"), 7).toArray()).toStrictEqual([1, 2, 3]);
  });

  test("turns a halo that stands as it is placed, and never one that faces the camera", () => {
    expect.hasAssertions();

    const halos = [{ ...halo, rotation }];
    const [placed, facing] = [material, { ...material, isFacing: true }].map((haloMaterial) =>
      createHaloGeometry({ halos, material: haloMaterial }).getAttribute(HALO_RIGHT_ATTRIBUTE),
    );
    assert.exists(placed);
    assert.exists(facing);

    expect(new Vector3().fromBufferAttribute(placed, 0).z).toBeCloseTo(-HALO_RADIUS);
    expect(new Vector3().fromBufferAttribute(facing, 0).x).toBeCloseTo(HALO_RADIUS);
  });

  test("lights a wide halo no more than a narrow one", () => {
    expect.hasAssertions();

    const scale = (2 * HALO_STRENGTH_RADIUS) / HALO_RADIUS;
    const colors = createHaloGeometry({ halos: [{ ...halo, scale: [scale, 1, 1] }], material }).getAttribute(
      HALO_COLOR_ATTRIBUTE,
    );

    expect(colors.getW(0)).toBeCloseTo(0.5);
  });

  test("lights lit air alike at any width", () => {
    expect.hasAssertions();

    const { color: _color, ...mist } = halo;
    const scale = (2 * HALO_STRENGTH_RADIUS) / HALO_RADIUS;
    const halos: Halo[] = [
      { ...mist, scale: [scale, 1, 1] },
      { ...mist, scale: [2 * scale, 1, 1] },
    ];
    const colors = createHaloGeometry({ halos, material }).getAttribute(HALO_COLOR_ATTRIBUTE);

    expect([colors.getW(0), colors.getW(4)]).toStrictEqual([HALO_MIST_STRENGTH, HALO_MIST_STRENGTH]);
  });

  test("holds how wide lit air is", () => {
    expect.hasAssertions();

    const { color: _color, ...mist } = halo;
    const mists = createHaloGeometry({ halos: [halo, mist], material }).getAttribute(HALO_MIST_ATTRIBUTE);

    expect(mists.getX(0)).toBe(0);
    expect(mists.getX(4)).toBeCloseTo(HALO_RADIUS);
  });

  test("lights a halo as strongly as its material states", () => {
    expect.hasAssertions();

    const opacity = 0.25;
    const colors = createHaloGeometry({ halos: [halo], material: { ...material, opacity } });

    expect(colors.getAttribute(HALO_COLOR_ATTRIBUTE).getW(0)).toBe(opacity);
  });
});
