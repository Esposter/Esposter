import { checkIsSeelieFollowed } from "#src/services/puzzle/checkIsSeelieFollowed";
import { SEELIE_FOLLOW_DISTANCE } from "#src/services/puzzle/constants";
import { createSeelie } from "#src/services/puzzle/createSeelie.test";
import { describe, expect, test } from "vitest";

describe(checkIsSeelieFollowed, () => {
  const seelie = createSeelie();

  test("a Seelie the character stands within the follow distance of is followed", () => {
    expect.hasAssertions();

    expect(checkIsSeelieFollowed(seelie, { x: SEELIE_FOLLOW_DISTANCE, z: 0 })).toBe(true);
  });

  test("a Seelie the character stands beyond the follow distance of is not followed", () => {
    expect.hasAssertions();

    expect(checkIsSeelieFollowed(seelie, { x: SEELIE_FOLLOW_DISTANCE + 1, z: 0 })).toBe(false);
  });
});
