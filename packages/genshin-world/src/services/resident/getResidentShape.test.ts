import { ResidentBodyType } from "#src/models/world/ResidentBodyType";
import { RESIDENT_BODY_SHAPES } from "#src/services/resident/constants";
import { getResidentShape } from "#src/services/resident/getResidentShape";
import { PROVISIONAL_LOCOMOTION } from "#src/services/world/locomotion/constants";
import { describe, expect, test } from "vitest";

describe(getResidentShape, () => {
  const capsule = { height: PROVISIONAL_LOCOMOTION.capsuleHeight, radius: PROVISIONAL_LOCOMOTION.capsuleRadius };

  test("a resident stands as its body type's shape", () => {
    expect.hasAssertions();

    expect(getResidentShape(ResidentBodyType.NpcChild)).toStrictEqual(RESIDENT_BODY_SHAPES[ResidentBodyType.NpcChild]);
  });

  test("a resident the body record leaves without a type stands as the capsule", () => {
    expect.hasAssertions();

    expect(getResidentShape(undefined)).toStrictEqual(capsule);
    expect(getResidentShape(ResidentBodyType.AvatarBoy)).toStrictEqual(capsule);
  });
});
