import { getChangedPathSetsByDate } from "#src/services/sweeps/ledgerCoverage/getChangedPathSetsByDate";
import { describe, expect, test } from "vitest";

describe(getChangedPathSetsByDate, () => {
  test("each date holds the paths of the commits on or after it, folders above them included", () => {
    expect.hasAssertions();

    const sets = getChangedPathSetsByDate(
      [
        { date: "b", paths: ["x/old.ts"] },
        { date: "d", paths: ["y/new.ts"] },
        { date: "c", paths: ["z.ts"] },
      ],
      ["c", "a"],
    );

    expect([...(sets.get("c") ?? [])].toSorted()).toStrictEqual(["y", "y/new.ts", "z.ts"]);
    expect([...(sets.get("a") ?? [])].toSorted()).toStrictEqual(["x", "x/old.ts", "y", "y/new.ts", "z.ts"]);
  });
});
