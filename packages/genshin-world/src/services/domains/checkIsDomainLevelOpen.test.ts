import type { DomainLevel } from "#src/models/domains/DomainLevel";

import { DomainKind } from "#src/models/domains/DomainKind";
import { checkIsDomainLevelOpen } from "#src/services/domains/checkIsDomainLevelOpen";
import { MONDAY, TUESDAY } from "#src/services/domains/constants.test";
import { describe, expect, test } from "vitest";

describe(checkIsDomainLevelOpen, () => {
  const LEVEL: DomainLevel = {
    disorder: "",
    dungeonId: 1001,
    enemyLevel: 37,
    recommendedRank: 30,
    resinCost: 0,
    scheduledDaysOfWeek: [1, 4],
    treeArtifacts: [],
    treeRewards: [],
  };

  test("a level at or below the player's Adventure Rank is open", () => {
    expect.hasAssertions();

    expect(checkIsDomainLevelOpen(DomainKind.Mastery, LEVEL, 30, MONDAY)).toBe(true);
    expect(checkIsDomainLevelOpen(DomainKind.Mastery, LEVEL, 35, MONDAY)).toBe(true);
  });

  test("a level above the player's Adventure Rank is refused", () => {
    expect.hasAssertions();

    expect(checkIsDomainLevelOpen(DomainKind.Mastery, LEVEL, 28, MONDAY)).toBe(false);
  });

  test("a level whose domain is closed today is refused", () => {
    expect.hasAssertions();

    expect(checkIsDomainLevelOpen(DomainKind.Mastery, LEVEL, 30, TUESDAY)).toBe(false);
  });

  test("a moment before the reset takes the previous game day's opening", () => {
    expect.hasAssertions();

    expect(checkIsDomainLevelOpen(DomainKind.Mastery, LEVEL, 30, TUESDAY.subtract({ milliseconds: 1 }))).toBe(true);
  });
});
