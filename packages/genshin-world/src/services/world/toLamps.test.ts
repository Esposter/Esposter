import type { Loft } from "genshin-engine";

import { toLamps } from "#src/services/world/toLamps";
import { createLoftsGeometry } from "genshin-engine";
import { Matrix4 } from "three";
import { describe, expect, test } from "vitest";

describe(toLamps, () => {
  const shine: Loft["shine"] = { color: [1, 1, 1], rimColor: [1, 1, 1], rimPower: 1 };
  const crystal: Loft = {
    color: 0,
    outline: [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ],
    rings: [
      [0, 0, 0, 1, 1],
      [1, 0, 0, 1, 1],
    ],
    rotation: [0, 0, 0, 1],
    shine,
  };
  const matrices = [new Matrix4(), new Matrix4().makeTranslation(1, 0, 0)];

  test("lights a lamp whose glass shines at every place it stands, and no crystal that only shines", () => {
    expect.hasAssertions();

    const lampLofts = [{ geometry: createLoftsGeometry([{ ...crystal, glow: [1, 0, 0] }]), matrices }];

    expect(toLamps(lampLofts).map(({ position }) => position[0])).toStrictEqual([0.5, 1.5]);
    expect(toLamps([{ geometry: createLoftsGeometry([crystal]), matrices }])).toStrictEqual([]);
  });

  test("stands a lamp in the middle of its glass, whatever only shines beside it", () => {
    expect.hasAssertions();

    const besideRings = crystal.rings.map(([along, x, ...ring]): Loft["rings"][number] => [along, x + 1, ...ring]);
    const geometry = createLoftsGeometry([
      { ...crystal, glow: [1, 0, 0] },
      { ...crystal, rings: besideRings },
    ]);

    expect(toLamps([{ geometry, matrices: [new Matrix4()] }]).map(({ position }) => position[0])).toStrictEqual([0.5]);
  });

  test("lights a lamp that glows at its head alone by half of what it gives off there", () => {
    expect.hasAssertions();

    const [whole, half] = [
      { ...crystal, faces: [0], glow: [1, 0, 0] satisfies Loft["glow"] },
      { ...crystal, faces: [0], headPaint: { color: 0, glow: [1, 0, 0] satisfies Loft["glow"] } },
    ].map((loft) => toLamps([{ geometry: createLoftsGeometry([loft]), matrices: [new Matrix4()] }]));

    expect(half?.[0]?.flux[0]).toBeCloseTo((whole?.[0]?.flux[0] ?? 0) / 2);
  });
});
