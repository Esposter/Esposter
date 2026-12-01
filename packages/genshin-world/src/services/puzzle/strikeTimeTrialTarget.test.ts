import { ChestKind } from "#src/models/chest/ChestKind";
import { TimeTrialChallengeState } from "#src/models/puzzle/TimeTrialChallengeState";
import { computeTimeTrialChestPlaces } from "#src/services/puzzle/computeTimeTrialChestPlaces";
import { createTimeTrialMarker } from "#src/services/puzzle/createTimeTrialMarker.test";
import { startTimeTrialChallenge } from "#src/services/puzzle/startTimeTrialChallenge";
import { stepTimeTrialChallenge } from "#src/services/puzzle/stepTimeTrialChallenge";
import { strikeTimeTrialTarget } from "#src/services/puzzle/strikeTimeTrialTarget";
import { describe, expect, test } from "vitest";

describe(strikeTimeTrialTarget, () => {
  test("finishing every target in time spawns the chest", () => {
    expect.hasAssertions();

    const marker = createTimeTrialMarker();
    startTimeTrialChallenge(marker.challenge);
    stepTimeTrialChallenge(marker.challenge, marker.challenge.limitSeconds / 2);
    strikeTimeTrialTarget(marker.challenge);
    strikeTimeTrialTarget(marker.challenge);

    expect({ chestPlaces: computeTimeTrialChestPlaces([marker]), state: marker.challenge.state }).toStrictEqual({
      chestPlaces: [{ id: `time-trial-chest-${marker.id}`, kind: ChestKind.Exquisite, position: marker.position }],
      state: TimeTrialChallengeState.Solved,
    });
  });
});
