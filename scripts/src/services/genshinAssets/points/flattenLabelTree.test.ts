import type { InteractiveMapLabel } from "#src/models/genshinAssets/points/InteractiveMapLabel";

import { flattenLabelTree } from "#src/services/genshinAssets/points/flattenLabelTree";
import { describe, expect, test } from "vitest";

describe(flattenLabelTree, () => {
  test("gives every label the id of the top-level label its branch sits under, the top-level label being its own", () => {
    expect.hasAssertions();

    const labels: InteractiveMapLabel[] = [
      { children: [{ children: [], id: 2, name: "b" }], id: 1, name: "a" },
      { children: [], id: 3, name: "c" },
    ];

    expect(flattenLabelTree(labels)).toStrictEqual([
      { categoryId: 1, id: 1, name: "a" },
      { categoryId: 1, id: 2, name: "b" },
      { categoryId: 3, id: 3, name: "c" },
    ]);
  });
});
