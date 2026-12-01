import { DomainKind } from "#src/models/domains/DomainKind";
import { ALL_DAYS_OF_WEEK } from "#src/services/domains/constants";
import { toWeeklyBossSchedule } from "#src/services/domains/toWeeklyBossSchedule";
import { describe, expect, test } from "vitest";

describe(toWeeklyBossSchedule, () => {
  test("a weekly boss's levels open every day and pay no Petrified Tree, its blossom paying instead", () => {
    expect.hasAssertions();

    expect(toWeeklyBossSchedule({ levels: [{ dungeonId: 1, enemyLevel: 2, recommendedRank: 3 }] })).toStrictEqual({
      artifactSetIds: [],
      kind: DomainKind.Trounce,
      levels: [
        {
          disorder: "",
          dungeonId: 1,
          enemyLevel: 2,
          recommendedRank: 3,
          resinCost: 0,
          scheduledDaysOfWeek: ALL_DAYS_OF_WEEK,
          treeArtifacts: [],
          treeRewards: [],
        },
      ],
    });
  });
});
