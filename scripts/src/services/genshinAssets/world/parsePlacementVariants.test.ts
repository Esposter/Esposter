import { parsePlacementVariants } from "#src/services/genshinAssets/world/parsePlacementVariants";
import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { describe, expect, test } from "vitest";

describe(parsePlacementVariants, () => {
  test("reads which variant each placement is drawn in, by its finest level's row", () => {
    expect.hasAssertions();

    // A MonoBehaviour with no name, then two rows of one placement, its finest level's and a coarser's, and another's
    const table = writeUint32s(0, 0, 0, 0, 0, 0, 0, 0, 3, 10, 0, 1, 10, 2, 4, 11, 0, 2);

    expect(parsePlacementVariants(table)).toStrictEqual(
      new Map([
        [10, 1],
        [11, 2],
      ]),
    );
  });
});
