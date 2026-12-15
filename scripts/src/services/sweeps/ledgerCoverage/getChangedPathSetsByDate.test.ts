import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { getChangedPathSetsByDate } from "#src/services/sweeps/ledgerCoverage/getChangedPathSetsByDate";
import { describe, expect, test } from "vitest";

describe(getChangedPathSetsByDate, () => {
  test("each date holds the paths of the commits on or after it, folders above them included", () => {
    expect.hasAssertions();

    const [epochDate, secondDate, thirdDate, fourthDate] = [0, 1, 2, 3].map((days) =>
      Temporal.PlainDate.from(EPOCH_DATE).add({ days }).toString(),
    );
    const sets = getChangedPathSetsByDate(
      [
        { date: secondDate, paths: ["x/old.ts"] },
        { date: fourthDate, paths: ["y/new.ts"] },
        { date: thirdDate, paths: ["z.ts"] },
      ],
      [thirdDate, epochDate],
    );

    expect([...(sets.get(thirdDate) ?? [])].toSorted()).toStrictEqual(["y", "y/new.ts", "z.ts"]);
    expect([...(sets.get(epochDate) ?? [])].toSorted()).toStrictEqual(["x", "x/old.ts", "y", "y/new.ts", "z.ts"]);
  });
});
