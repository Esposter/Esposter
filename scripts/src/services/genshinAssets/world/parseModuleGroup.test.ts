import { parseModuleGroup } from "#src/services/genshinAssets/world/parseModuleGroup";
import { writeFloats } from "#src/services/genshinAssets/world/writeFloats.test";
import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { describe, expect, test } from "vitest";

// A group's head: a name of one character aligned to four, a word, then the count of its parts
const writeHead = (count: number): Buffer =>
  Buffer.concat([writeUint32s(1), Buffer.from("a\0\0\0"), writeUint32s(0, count)]);
// A part: its turn, place, scale and bounds, its prefab's id and its number, then each level of detail's materials
const writePart = (prefabId: number, x: number, levelMaterialCounts: number[]): Buffer =>
  Buffer.concat([
    writeFloats(0, 0, 0, 1, x, 0, 0, 1, 1, 1),
    Buffer.alloc(24),
    writeUint32s(prefabId, 0, levelMaterialCounts.length),
    ...levelMaterialCounts.map((count) => Buffer.concat([writeUint32s(count), Buffer.alloc(count * 12 + 20)])),
  ]);

describe(parseModuleGroup, () => {
  test("a group's bytes give each part's prefab and place, past its levels, and not the merged far mesh", () => {
    expect.hasAssertions();

    const bytes = Buffer.concat([
      writeHead(3),
      writePart(1, 2, [2, 1]),
      writePart(3, 4, [1]),
      writePart(0, 0, [1]),
      Buffer.alloc(32),
    ]);

    expect(parseModuleGroup(bytes)).toStrictEqual([
      { place: { position: [2, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }, prefabId: 1 },
      { place: { position: [4, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }, prefabId: 3 },
    ]);
  });

  test("throws when the parts do not end where the bytes do", () => {
    expect.hasAssertions();

    expect(() => parseModuleGroup(writeHead(0))).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, 0 parts end at byte 48 of 16]`,
    );
  });
});
