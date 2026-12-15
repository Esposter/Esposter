import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { getChangedPathSetsByDate } from "#src/services/sweeps/ledgerCoverage/getChangedPathSetsByDate";
import { describe, expect, test } from "vitest";

const getDate = (days: number) => Temporal.PlainDate.from(EPOCH_DATE).add({ days }).toString();

describe(getChangedPathSetsByDate, () => {
  test("each date holds the paths of the commits on or after it, folders above them included", () => {
    expect.hasAssertions();

    const epochDate = getDate(0);
    const secondDate = getDate(1);
    const thirdDate = getDate(2);
    const fourthDate = getDate(3);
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
