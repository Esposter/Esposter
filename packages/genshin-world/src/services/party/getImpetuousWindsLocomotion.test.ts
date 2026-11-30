import { BodyType } from "#src/models/character/BodyType";
import { getImpetuousWindsLocomotion } from "#src/services/party/getImpetuousWindsLocomotion";
import { BodyTypeLocomotionMap } from "#src/services/world/locomotion/BodyTypeLocomotionMap";
import { describe, expect, test } from "vitest";

describe(getImpetuousWindsLocomotion, () => {
  test("raises the walking speed by Impetuous Winds' 10% Movement SPD", () => {
    expect.hasAssertions();

    const locomotion = BodyTypeLocomotionMap[BodyType.MediumFemale];

    expect(getImpetuousWindsLocomotion(locomotion).walkSpeed / locomotion.walkSpeed).toBeCloseTo(1.1);
  });
});
