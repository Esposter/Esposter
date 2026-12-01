import type { ImaginariumMember } from "#src/models/imaginarium/ImaginariumMember";

import { IMAGINARIUM_VIGOR } from "#src/services/imaginarium/constants";
import { IMAGINARIUM_MEMBER } from "#src/services/imaginarium/constants.test";
import { restoreImaginariumVigor } from "#src/services/imaginarium/restoreImaginariumVigor";
import { describe, expect, test } from "vitest";

describe(restoreImaginariumVigor, () => {
  test("a Mystery Cache's option restores a character's Vigor", () => {
    expect.hasAssertions();

    const member: ImaginariumMember = { ...IMAGINARIUM_MEMBER, vigor: 0 };

    expect(restoreImaginariumVigor(member)).toStrictEqual({ ...member, vigor: IMAGINARIUM_VIGOR });
  });
});
