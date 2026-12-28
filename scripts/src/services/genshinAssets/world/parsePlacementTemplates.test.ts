import { parsePlacementTemplates } from "#src/services/genshinAssets/world/parsePlacementTemplates";
import { writeFloats } from "#src/services/genshinAssets/world/writeFloats.test";
import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { describe, expect, test } from "vitest";

describe(parsePlacementTemplates, () => {
  // A MonoBehaviour with no name
  const header = writeUint32s(0, 0, 0, 0, 0, 0, 0, 0);
  const PREFAB_ID = 1;
  const EVERY_MATERIAL = 0xffffffff;
  // An empty dictionary of one kind, a ramp by its key, its hash and its row, and an empty dictionary of the last kind
  const ramp = writeUint32s(0, 0, 1, 5, 1, 6, 7, 1, 8, 0, 0);
  const noRamp = writeUint32s(0, 0, 0, 0, 0, 0, 0);
  // The prefab's own values, then a placement's: a vector, a colour, a float and a ramp on every material, and a float
  // On the second alone, with one move of its particles
  const variants = Buffer.concat([
    writeUint32s(2),
    writeUint32s(1, EVERY_MATERIAL, 0, 0, 0, 0, 0, 0),
    noRamp,
    writeUint32s(0),
    writeUint32s(2, EVERY_MATERIAL, 1, 2, 1),
    writeFloats(0.5, 0.5, 0.5, 0.5),
    writeUint32s(1, 3, 1),
    writeFloats(1, 0, 1, 0.5),
    writeUint32s(1, 4, 1),
    writeFloats(0.25),
    ramp,
    writeUint32s(1, 0, 0, 0, 0, 1, 4, 1),
    writeFloats(2),
    noRamp,
    writeUint32s(1, 0, 0, 0, 0, 0, 0),
  ]);
  const values = [
    { colors: { 2: [0.5, 0.5, 0.5, 0.5], 3: [1, 0, 1, 0.5] }, floats: { 4: 0.25 }, materialIndex: -1 },
    { colors: {}, floats: { 4: 2 }, materialIndex: 1 },
  ];

  test("reads what a prefab's placements set over its materials, at its finest level alone", () => {
    expect.hasAssertions();

    const table = Buffer.concat([
      header,
      writeUint32s(2, PREFAB_ID, 0),
      variants,
      writeUint32s(PREFAB_ID, 1, 1, 1, EVERY_MATERIAL, 0, 0, 0, 0, 0, 0),
      noRamp,
      writeUint32s(0),
    ]);

    expect(parsePlacementTemplates(table)).toStrictEqual(
      new Map([[PREFAB_ID, [[{ colors: {}, floats: {}, materialIndex: -1 }], values]]]),
    );
  });

  test("refuses a table that ends past what it reads", () => {
    expect.hasAssertions();

    expect(() =>
      parsePlacementTemplates(Buffer.concat([header, writeUint32s(0, 0)])),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: SceneMpbTemplateConfig, ends at byte 36 of 40]`,
    );
  });
});
