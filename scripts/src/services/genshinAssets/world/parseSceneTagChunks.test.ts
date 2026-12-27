import { parseSceneTagChunks } from "#src/services/genshinAssets/world/parseSceneTagChunks";
import { writeFloats } from "#src/services/genshinAssets/world/writeFloats.test";
import { writePlacementChunk } from "#src/services/genshinAssets/world/writePlacementChunk.test";
import { writeSceneTagCells } from "#src/services/genshinAssets/world/writeSceneTagCells.test";
import { describe, expect, test } from "vitest";

describe(parseSceneTagChunks, () => {
  test("reads each tag's chunks past every other field of the stream and its cells", () => {
    expect.hasAssertions();

    // The stream's mask and one group, its id and one cell of every field: its stream, group, level and id, its corner
    // And size, the hash of a chunk that always stands in it, then its one tag
    const cells = Buffer.concat([
      Buffer.from([0x9f, 0x01, 0x03, 0x00, 0x01, 0xff, 0x00, 0x00, 0x00, 0x00, 0x05]),
      writeFloats(0, 0),
      Buffer.from([0x07]),
      writeFloats(1, 1, 1),
      Buffer.from([0x01, 0x03, 0x01, 0x07, 0x01, 0x01, 0x01, 0x01, 0x02]),
      // The stream's id, kind, column, row and version
      Buffer.from([0x00, 0x02, 0x02, 0x03, 0x01]),
    ]);

    expect(parseSceneTagChunks(cells)).toStrictEqual([{ heldHashes: [1n], tagId: 1, unheldHashes: [2n] }]);
  });

  test("reads nothing from a chunk of placements", () => {
    expect.hasAssertions();

    expect(parseSceneTagChunks(writePlacementChunk(0))).toStrictEqual([]);
  });

  test("throws at cells that end before their bytes do", () => {
    expect.hasAssertions();

    expect(() =>
      parseSceneTagChunks(Buffer.concat([writeSceneTagCells(), Buffer.alloc(1)])),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: StreamGen, a stream's cells end at byte 13 of 14]`,
    );
  });
});
