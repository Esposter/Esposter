import { readOpeningParentQuestIds } from "#src/services/genshinText/readOpeningParentQuestIds";
import { describe, expect, test } from "vitest";

describe(readOpeningParentQuestIds, () => {
  // Made-up titles, each the one quest it names; the opening's own world quest is 100
  const titleQuestIds = new Map([
    ["a", [300]],
    ["b", [200]],
    ["c", [100]],
    ["d", [400, 500]],
  ]);

  test("reads the quest each wiki title names, once, and no quest of the opening's own", () => {
    expect.hasAssertions();

    expect(readOpeningParentQuestIds(["b", "a", "b", "c"], 100, titleQuestIds)).toStrictEqual([200, 300]);
  });

  test("refuses a title that names no single quest, so a drifted title cannot leave a gate unlinked", () => {
    expect.hasAssertions();

    expect(() => readOpeningParentQuestIds(["e"], 100, titleQuestIds)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: e, names no single quest or chapter in the dump]`,
    );
    expect(() => readOpeningParentQuestIds(["d"], 100, titleQuestIds)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: d, names no single quest or chapter in the dump]`,
    );
  });
});
