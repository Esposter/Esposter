import type { ExcelSceneTagRow } from "#src/models/genshinAssets/world/ExcelSceneTagRow";

import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { getSceneTagId } from "#src/services/genshinAssets/world/getSceneTagId";
import { toHeldSceneTagIds } from "#src/services/genshinAssets/world/toHeldSceneTagIds";
import { describe, expect, test } from "vitest";

const createRow = (sceneTagName: string, row?: Partial<ExcelSceneTagRow>): ExcelSceneTagRow => ({
  isDefaultValid: false,
  sceneId: OPEN_WORLD_SCENE_ID,
  sceneTagName,
  ...row,
});

describe(toHeldSceneTagIds, () => {
  test("holds the open world's tags that are valid by default, and none of another scene's", () => {
    expect.hasAssertions();

    const rows = [
      createRow("before", { isDefaultValid: true }),
      createRow("after"),
      createRow("elsewhere", { isDefaultValid: true, sceneId: 0 }),
    ];

    expect(toHeldSceneTagIds(rows, [])).toStrictEqual(new Set([getSceneTagId("before")]));
  });

  test.each([
    ["(!after)", true],
    ["(before&& !after)", true],
    ["(!before&&!after)", false],
    ["(after || before)", true],
    ["(after)", false],
    ["(true)", true],
  ])("a tag whose expression is %s holds: %s", (sceneTagExpression, isHeld) => {
    expect.hasAssertions();

    const rows = [createRow("before", { isDefaultValid: true }), createRow("after"), createRow("combined")];
    const heldIds = toHeldSceneTagIds(rows, [
      { sceneId: OPEN_WORLD_SCENE_ID, sceneTagExpression, sceneTagName: "combined" },
    ]);

    expect(heldIds.has(getSceneTagId("combined"))).toBe(isHeld);
  });
});
