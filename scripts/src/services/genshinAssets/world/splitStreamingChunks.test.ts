import { splitStreamingChunks } from "#src/services/genshinAssets/world/splitStreamingChunks";
import { describe, expect, test } from "vitest";

describe(splitStreamingChunks, () => {
  test("cuts each chunk from where the one before it ends, and leaves out what fills the last word", () => {
    expect.hasAssertions();

    const blob = Buffer.from([0, 0, 0, 0, 1, 2, 2, 0]);
    const entries = [
      { end: 1, hash: 1n },
      { end: 3, hash: 2n },
    ];

    expect(splitStreamingChunks(blob, entries)).toStrictEqual([
      { bytes: Buffer.from([1]), hash: 1n },
      { bytes: Buffer.from([2, 2]), hash: 2n },
    ]);
  });
});
