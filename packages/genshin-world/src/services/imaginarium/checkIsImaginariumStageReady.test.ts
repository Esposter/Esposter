import type { ImaginariumMember } from "#src/models/imaginarium/ImaginariumMember";

import { checkIsImaginariumStageReady } from "#src/services/imaginarium/checkIsImaginariumStageReady";
import { IMAGINARIUM_PERFORMER_COUNT } from "#src/services/imaginarium/constants";
import { IMAGINARIUM_MEMBER } from "#src/services/imaginarium/constants.test";
import { describe, expect, test } from "vitest";

describe(checkIsImaginariumStageReady, () => {
  test("should be ready with four characters each holding Vigor", () => {
    expect.hasAssertions();

    expect(
      checkIsImaginariumStageReady(Array.from({ length: IMAGINARIUM_PERFORMER_COUNT }, () => IMAGINARIUM_MEMBER)),
    ).toBe(true);
  });

  test("should not be ready once one of the four is out of Vigor", () => {
    expect.hasAssertions();

    const spentMember: ImaginariumMember = { ...IMAGINARIUM_MEMBER, vigor: 0 };

    expect(
      checkIsImaginariumStageReady([IMAGINARIUM_MEMBER, IMAGINARIUM_MEMBER, IMAGINARIUM_MEMBER, spentMember]),
    ).toBe(false);
  });

  test("should not be ready with fewer characters than a stage takes", () => {
    expect.hasAssertions();

    expect(checkIsImaginariumStageReady([IMAGINARIUM_MEMBER, IMAGINARIUM_MEMBER, IMAGINARIUM_MEMBER])).toBe(false);
  });
});
