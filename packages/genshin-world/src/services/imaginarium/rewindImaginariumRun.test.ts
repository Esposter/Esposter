import type { ImaginariumRun } from "#src/models/imaginarium/ImaginariumRun";

import { IMAGINARIUM_REWIND_COST } from "#src/services/imaginarium/constants";
import { IMAGINARIUM_MEMBER } from "#src/services/imaginarium/constants.test";
import { rewindImaginariumRun } from "#src/services/imaginarium/rewindImaginariumRun";
import { describe, expect, test } from "vitest";

describe(rewindImaginariumRun, () => {
  const checkpoint = [IMAGINARIUM_MEMBER];
  const principalCast = [{ ...IMAGINARIUM_MEMBER, vigor: 0 }];

  test("a run rewinds to its last boss stage", () => {
    expect.hasAssertions();

    const run: ImaginariumRun = { checkpoint, principalCast, rewinds: IMAGINARIUM_REWIND_COST * 2 };

    expect(rewindImaginariumRun(run)).toStrictEqual({
      checkpoint,
      principalCast: checkpoint,
      rewinds: IMAGINARIUM_REWIND_COST,
    });
  });

  test("a rewind is refused once the run's rewinds are used", () => {
    expect.hasAssertions();

    const run: ImaginariumRun = { checkpoint, principalCast, rewinds: 0 };

    expect(rewindImaginariumRun(run)).toStrictEqual(run);
  });
});
