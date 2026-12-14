import { createHomeProgress } from "#src/services/home/createHomeProgress.test";
import { dismissHomeCompanion } from "#src/services/home/dismissHomeCompanion";
import { describe, expect, test } from "vitest";

describe(dismissHomeCompanion, () => {
  const CHARACTER_ID = 10_000_001;
  const OTHER_CHARACTER_ID = 10_000_002;
  const progress = createHomeProgress({ companionIds: [CHARACTER_ID, OTHER_CHARACTER_ID] });

  test("a dismissed companion leaves the realm", () => {
    expect.hasAssertions();

    expect(dismissHomeCompanion(CHARACTER_ID, progress)).toStrictEqual({
      ...progress,
      companionIds: [OTHER_CHARACTER_ID],
    });
  });
});
