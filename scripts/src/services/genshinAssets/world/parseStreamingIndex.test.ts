import { parseStreamingIndex } from "#src/services/genshinAssets/world/parseStreamingIndex";
import { writeStreamingIndex } from "#src/services/genshinAssets/world/writeStreamingIndex.test";
import { describe, expect, test } from "vitest";

describe(parseStreamingIndex, () => {
  test("reads each chunk's end and hash past a name that does not fill its last word", () => {
    expect.hasAssertions();

    const entries = [
      { end: 1, hash: 1n },
      { end: 2, hash: 0n },
    ];

    expect(parseStreamingIndex(writeStreamingIndex(entries))).toStrictEqual(entries);
  });
});
