import { createTwoEditHistory } from "#src/services/history/createTwoEditHistory.test";
import { redoHistory } from "#src/services/history/redoHistory";
import { undoHistory } from "#src/services/history/undoHistory";
import { describe, expect, test } from "vitest";

describe(redoHistory, () => {
  test("redo order", () => {
    expect.hasAssertions();

    const history = createTwoEditHistory();
    const firstUndo = undoHistory(history);
    const secondUndo = undoHistory(firstUndo.history);
    const firstRedo = redoHistory(secondUndo.history);
    const secondRedo = redoHistory(firstRedo.history);

    expect([firstRedo.entry, secondRedo.entry]).toStrictEqual(["a", "b"]);
    expect(secondRedo.history).toStrictEqual(history);
  });
});
