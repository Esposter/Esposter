import { DomainChallengeOutcome } from "#src/models/domains/DomainChallengeOutcome";
import { IMAGINARIUM_PERFORMER_COUNT, IMAGINARIUM_VIGOR } from "#src/services/imaginarium/constants";
import { IMAGINARIUM_MEMBER, IMAGINARIUM_PROGRESS } from "#src/services/imaginarium/constants.test";
import { fightImaginariumStage } from "#src/services/imaginarium/fightImaginariumStage";
import { describe, expect, test } from "vitest";

describe(fightImaginariumStage, () => {
  const cast = Array.from({ length: IMAGINARIUM_PERFORMER_COUNT }, () => IMAGINARIUM_MEMBER);
  const fought = cast.map(() => ({ ...IMAGINARIUM_MEMBER, energy: 40, vigor: IMAGINARIUM_VIGOR - 1 }));

  test("a stage is fought by four performers with Vigor", () => {
    expect.hasAssertions();

    expect(fightImaginariumStage(cast, IMAGINARIUM_PROGRESS, false)).toStrictEqual({
      isFought: true,
      outcome: DomainChallengeOutcome.Cleared,
      principalCast: fought,
    });
  });

  test("a stage is refused without four performers", () => {
    expect.hasAssertions();

    const threePerformers = cast.slice(1);

    expect(fightImaginariumStage(threePerformers, IMAGINARIUM_PROGRESS, false)).toStrictEqual({
      isFought: false,
      principalCast: threePerformers,
    });
  });

  test("a stage whose party falls before its defeats is wiped", () => {
    expect.hasAssertions();

    expect(fightImaginariumStage(cast, { ...IMAGINARIUM_PROGRESS, defeats: 1 }, true)).toStrictEqual({
      isFought: true,
      outcome: DomainChallengeOutcome.Wiped,
      principalCast: fought,
    });
  });
});
