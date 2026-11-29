import { createTwoEditHistory } from "#src/services/history/createTwoEditHistory.test";
import { undoHistory } from "#src/services/history/undoHistory";
import { describe, expect, test } from "vitest";

describe(undoHistory, () => {
  test("undo order", () => {
    expect.hasAssertions();

    const history = createTwoEditHistory();
    const firstUndo = undoHistory(history);
    const secondUndo = undoHistory(firstUndo.history);

    expect([firstUndo.entry, secondUndo.entry]).toStrictEqual(["b", "a"]);
  });
});
