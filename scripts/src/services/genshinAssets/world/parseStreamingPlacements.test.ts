import { parseStreamingPlacements } from "#src/services/genshinAssets/world/parseStreamingPlacements";
import { writeFloats } from "#src/services/genshinAssets/world/writeFloats.test";
import { describe, expect, test } from "vitest";

describe(parseStreamingPlacements, () => {
  test("reads a record's fields by its mask, and skips one that places nothing", () => {
    expect.hasAssertions();

    // Every field: flags, a path hash past one byte, a prefab id, a radius, a full position, a rotation about y alone,
    // A scale of no components, an instance and a parent, then the flag bit with no bytes
    const placed = Buffer.concat([
      Buffer.from([0xff, 0x07, 0x00, 0x80, 0x01, 0x02]),
      writeFloats(1),
      Buffer.from([0x07]),
      writeFloats(1, 2, 3),
      Buffer.from([0x02]),
      writeFloats(90),
      Buffer.from([0x00, 0x03, 0x00]),
    ]);
    // A record of a prefab id alone, with no position
    const unplaced = Buffer.from([0x04, 0x01]);

    expect(parseStreamingPlacements(Buffer.concat([Buffer.from([0x03, 0x00, 0x02]), placed, unplaced]))).toStrictEqual([
      {
        instanceId: 3,
        pathHash: "128",
        position: [1, 2, 3],
        prefabId: 2,
        radius: 1,
        rotation: [0, 90, 0],
        scale: [1, 1, 1],
      },
    ]);
  });

  test("places nothing from a chunk of another structure", () => {
    expect.hasAssertions();

    // A chunk whose mask carries a bit past the id and the records
    expect(parseStreamingPlacements(Buffer.from([0x07, 0x00, 0x01, 0x10, 0x00]))).toStrictEqual([]);
  });

  test("ends a chunk at a record whose floats run past it", () => {
    expect.hasAssertions();

    // A record of a full position whose last float the chunk cuts short
    const chunk = Buffer.concat([Buffer.from([0x02, 0x01, 0x10, 0x07]), writeFloats(1, 2), Buffer.from([0x00])]);

    expect(parseStreamingPlacements(chunk)).toStrictEqual([]);
  });
});
