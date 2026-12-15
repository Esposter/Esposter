import { toHuggingFaceBatches } from "#src/services/hostedAssets/huggingFace/toHuggingFaceBatches";
import { describe, expect, test } from "vitest";

describe(toHuggingFaceBatches, () => {
  test("fills each run in order up to the budget", () => {
    expect.hasAssertions();

    const records = [{ byteLength: 4 }, { byteLength: 4 }, { byteLength: 4 }, { byteLength: 1 }];

    expect(toHuggingFaceBatches(records, 8)).toStrictEqual([
      [records[0], records[1]],
      [records[2], records[3]],
    ]);
  });

  test("puts a record over the budget in a run of its own", () => {
    expect.hasAssertions();

    const records = [{ byteLength: 1 }, { byteLength: 9 }, { byteLength: 1 }];

    expect(toHuggingFaceBatches(records, 8)).toStrictEqual([[records[0]], [records[1]], [records[2]]]);
  });

  test("makes no run for no records", () => {
    expect.hasAssertions();

    expect(toHuggingFaceBatches([], 8)).toStrictEqual([]);
  });
});
