import { createLampShadowBaker } from "#src/services/genshinAssets/lamps/createLampShadowBaker";
import { LAMP_SHADOW_SIZE } from "genshin-engine";
import { BoxGeometry, Matrix4, PlaneGeometry, Vector3 } from "three";
import { describe, expect, test } from "vitest";

// Everything right of the lamp, at a distance before it
const createWall = (distance: number) => ({
  geometry: new PlaneGeometry(100, 100),
  matrices: [new Matrix4().makeTranslation(50, 0, -distance)],
});
const readRows = (depths: Uint8Array): number[][] =>
  Array.from({ length: LAMP_SHADOW_SIZE }, (_row, row) => [
    ...depths.subarray(row * LAMP_SHADOW_SIZE, (row + 1) * LAMP_SHADOW_SIZE),
  ]);

describe(createLampShadowBaker, () => {
  const near = 1;
  // A lamp looking down its own z over a quarter turn, so a place is seen as far across the square as it is off
  const lamp = {
    cone: { direction: [0, 0, -1], innerCosine: 1, outerCosine: Math.SQRT1_2 },
    near,
    position: [0, 0, 0],
    reach: 10,
  } as const;
  const LIT_ROW = Array.from({ length: LAMP_SHADOW_SIZE }, () => 255);

  test("a wall between a lamp and a place leaves it dark", () => {
    expect.hasAssertions();

    const depths = createLampShadowBaker([createWall(lamp.reach / 2)])(lamp);
    const shadedRow = LIT_ROW.map((step, column) => (column < LAMP_SHADOW_SIZE / 2 ? step : Math.ceil(step / 2)));

    expect(readRows(depths)).toStrictEqual(Array.from({ length: LAMP_SHADOW_SIZE }, () => shadedRow));
  });

  test("what stands nearer a lamp than it is held to shades nothing, nor does what stands behind it", () => {
    expect.hasAssertions();

    const depths = createLampShadowBaker([createWall(near / 2), createWall(-near)])(lamp);

    expect(readRows(depths)).toStrictEqual(Array.from({ length: LAMP_SHADOW_SIZE }, () => LIT_ROW));
  });

  test("a lamp inside a part shines out of it, and a mirrored part shades as its own face does", () => {
    expect.hasAssertions();

    const box = { geometry: new BoxGeometry(near * 4, near * 4, near * 4), matrices: [new Matrix4()] };
    const { geometry, matrices } = createWall(lamp.reach / 2);
    const mirroredWall = {
      geometry: geometry.clone().rotateY(Math.PI),
      matrices: matrices.map((matrix) => matrix.clone().scale(new Vector3(1, 1, -1))),
    };

    expect(readRows(createLampShadowBaker([box])(lamp))).toStrictEqual(
      Array.from({ length: LAMP_SHADOW_SIZE }, () => LIT_ROW),
    );
    expect(createLampShadowBaker([mirroredWall])(lamp)).toStrictEqual(
      createLampShadowBaker([{ geometry, matrices }])(lamp),
    );
  });

  test("a wall that runs past a lamp shades only what lies ahead of it", () => {
    expect.hasAssertions();

    // The wall stands along the lamp's way, right of it, from far behind it to far ahead, and at a distance no column
    // Sees it on the edge between two steps from
    const distance = 2.1;
    const wall = {
      geometry: new PlaneGeometry(100, 100),
      matrices: [new Matrix4().makeRotationY(-Math.PI / 2).setPosition(distance, 0, 0)],
    };
    const shadedRow = LIT_ROW.map((step, column) => {
      // How far right of the lamp the column looks for each metre ahead
      const across = (2 * column + 1) / LAMP_SHADOW_SIZE - 1;
      return across > 0 ? Math.min(Math.ceil((distance / across / lamp.reach) * step), step) : step;
    });

    expect(readRows(createLampShadowBaker([wall])(lamp))).toStrictEqual(
      Array.from({ length: LAMP_SHADOW_SIZE }, () => shadedRow),
    );
  });
});
