import { TRAVELER_LOCOMOTION_CLIPS } from "#src/services/character/constants";
import { selectTravelerLocomotionClip } from "#src/services/character/selectTravelerLocomotionClip";
import { LocomotionState } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(selectTravelerLocomotionClip, () => {
  test("the Traveler's walk cycle plays while it walks", () => {
    expect.hasAssertions();

    expect(selectTravelerLocomotionClip(LocomotionState.Walk)).toBe(TRAVELER_LOCOMOTION_CLIPS[LocomotionState.Walk]);
  });

  test("the Traveler's standing motion plays while it is still", () => {
    expect.hasAssertions();

    expect(selectTravelerLocomotionClip(LocomotionState.Idle)).toBe(TRAVELER_LOCOMOTION_CLIPS[LocomotionState.Idle]);
  });
});
