import { getGameDataLockObject } from "#src/services/data/getGameDataLockObject";
import { describe, expect, test } from "vitest";

describe(getGameDataLockObject, () => {
  test("refuses a key the lock does not hold, even one a prototype has", () => {
    expect.hasAssertions();

    expect(() => getGameDataLockObject({}, "constructor")).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: constructor, is not in the game data lock]`,
    );
  });
});
