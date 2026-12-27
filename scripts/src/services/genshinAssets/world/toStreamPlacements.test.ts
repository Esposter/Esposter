import { toStreamPlacements } from "#src/services/genshinAssets/world/toStreamPlacements";
import { writePlacementChunk } from "#src/services/genshinAssets/world/writePlacementChunk.test";
import { writeSceneTagCells } from "#src/services/genshinAssets/world/writeSceneTagCells.test";
import { writeStreamingIndex } from "#src/services/genshinAssets/world/writeStreamingIndex.test";
import { describe, expect, test } from "vitest";

describe(toStreamPlacements, () => {
  test.each([
    ["holds", [1], [1, 0]],
    ["does not hold", [], [2, 0]],
  ])("a chunk set aside for a scene tag's other state places nothing while the tag %s", (_state, heldIds, places) => {
    expect.hasAssertions();

    // The chunk that stands with the tag, the one that stands without it, one that always stands, then the cells
    const { length } = writePlacementChunk(0);
    const cells = writeSceneTagCells();
    const blob = Buffer.concat([Buffer.alloc(4), ...[1, 2, 0].map((x) => writePlacementChunk(x)), cells]);
    const index = writeStreamingIndex([
      { end: length, hash: 1n },
      { end: length * 2, hash: 2n },
      { end: length * 3, hash: 3n },
      { end: length * 3 + cells.length, hash: 4n },
    ]);

    expect(toStreamPlacements(blob, index, new Set(heldIds)).map(({ position: [x] }) => x)).toStrictEqual(places);
  });
});
