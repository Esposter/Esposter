import { FIXED_STEP_SECONDS } from "#src/services/constants";
import {
  VERDANT_DEW_GATHER_SECONDS,
  VERDANT_DEW_GATHERING_SECONDS,
  VERDANT_DEW_MAXIMUM_COUNT,
} from "#src/services/party/constants";
import { createParty } from "#src/services/party/createParty";
import { stepVerdantDew } from "#src/services/party/stepVerdantDew";
import { describe, expect, test } from "vitest";

describe(stepVerdantDew, () => {
  test("gathers a Dew in 146 of the 149 frames a Lunar-Bloom lets it gather, keeping the rest toward the next", () => {
    expect.hasAssertions();

    const party = createParty([1]);
    party.step.verdantGatheringSeconds = VERDANT_DEW_GATHERING_SECONDS;
    stepVerdantDew(party, VERDANT_DEW_GATHER_SECONDS);
    stepVerdantDew(party, 1);

    expect({
      gatheredSeconds: party.step.verdantGatheredSeconds,
      gatheringSeconds: party.step.verdantGatheringSeconds,
      verdantDew: party.verdantDew,
    }).toStrictEqual({ gatheredSeconds: expect.closeTo(3 / 60, 9), gatheringSeconds: 0, verdantDew: { count: 1 } });
  });

  test("gathers nothing past the most Dew a party holds", () => {
    expect.hasAssertions();

    const party = createParty([1]);
    party.verdantDew = { count: VERDANT_DEW_MAXIMUM_COUNT };
    party.step.verdantGatheringSeconds = VERDANT_DEW_GATHERING_SECONDS;
    stepVerdantDew(party, VERDANT_DEW_GATHERING_SECONDS);

    expect({
      gatheredSeconds: party.step.verdantGatheredSeconds,
      gatheringSeconds: party.step.verdantGatheringSeconds,
      verdantDew: party.verdantDew,
    }).toStrictEqual({ gatheredSeconds: 0, gatheringSeconds: 0, verdantDew: { count: VERDANT_DEW_MAXIMUM_COUNT } });
  });

  test("the gathering ends on the step its seconds run out, not one step late", () => {
    expect.hasAssertions();

    const party = createParty([1]);
    party.step.verdantGatheringSeconds = 5;
    for (let step = 0; step < 300; step++) stepVerdantDew(party, FIXED_STEP_SECONDS);

    expect(party.step.verdantGatheringSeconds).toBe(0);
  });
});
