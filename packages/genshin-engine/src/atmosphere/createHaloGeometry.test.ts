import type { Halo } from "#src/models/atmosphere/Halo";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_MIST_STRENGTH,
  HALO_RADIUS,
  HALO_RIGHT_ATTRIBUTE,
  HALO_STRENGTH_RADIUS,
} from "#src/atmosphere/constants";
import { createHaloGeometry } from "#src/atmosphere/createHaloGeometry";
import { Vector3 } from "three";
import { describe, expect, test } from "vitest";

describe(createHaloGeometry, () => {
  const halo: Halo = { color: 0xffffff, position: [1, 2, 3], rotation: [0, 0, 0, 1], scale: [1, 1, 1] };
  // A quarter turn about the height, which turns a disc's right edge away from the camera's
  const rotation: Halo["rotation"] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];

  test("draws a halo as one quad round its place", () => {
    expect.hasAssertions();

    const geometry = createHaloGeometry([halo, halo]);

    expect(geometry.getIndex()?.count).toBe(12);
    expect(new Vector3().fromBufferAttribute(geometry.getAttribute("position"), 7).toArray()).toStrictEqual([1, 2, 3]);
  });

  test("turns a halo that stands as it is placed, and never one that faces the camera", () => {
    expect.hasAssertions();

    const rights = createHaloGeometry([
      { ...halo, rotation },
      { ...halo, isFacing: true, rotation },
    ]).getAttribute(HALO_RIGHT_ATTRIBUTE);

    expect(new Vector3().fromBufferAttribute(rights, 0).z).toBeCloseTo(-HALO_RADIUS);
    expect(new Vector3().fromBufferAttribute(rights, 4).x).toBeCloseTo(HALO_RADIUS);
  });

  test("lights a wide halo no more than a narrow one", () => {
    expect.hasAssertions();

    const scale = (2 * HALO_STRENGTH_RADIUS) / HALO_RADIUS;
    const colors = createHaloGeometry([{ ...halo, scale: [scale, 1, 1] }]).getAttribute(HALO_COLOR_ATTRIBUTE);

    expect(colors.getW(0)).toBeCloseTo(0.5);
  });

  test("lights lit air alike at any width", () => {
    expect.hasAssertions();

    const { color: _color, ...mist } = halo;
    const scale = (2 * HALO_STRENGTH_RADIUS) / HALO_RADIUS;
    const colors = createHaloGeometry([
      { ...mist, scale: [scale, 1, 1] },
      { ...mist, scale: [2 * scale, 1, 1] },
    ]).getAttribute(HALO_COLOR_ATTRIBUTE);

    expect([colors.getW(0), colors.getW(4)]).toStrictEqual([HALO_MIST_STRENGTH, HALO_MIST_STRENGTH]);
  });
});
