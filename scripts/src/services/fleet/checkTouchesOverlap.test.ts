import { checkTouchesOverlap } from "#src/services/fleet/checkTouchesOverlap";
import { describe, expect, test } from "vitest";

describe(checkTouchesOverlap, () => {
  test.each([
    {
      expected: true,
      name: "reads a path shared by two touch sets as an overlap",
      otherTouches: ["c.ts", "a/b.ts"],
      touches: ["a/b.ts"],
    },
    {
      expected: true,
      name: "reads a directory and a path under it as an overlap, a trailing slash aside",
      otherTouches: ["extracted/natlan/world/world.json"],
      touches: ["extracted/natlan/"],
    },
    {
      expected: false,
      name: "reads sibling paths sharing a name prefix as no overlap",
      otherTouches: ["extracted/natlan-2/world.json"],
      touches: ["extracted/natlan"],
    },
    {
      expected: true,
      name: "reads a glob as the directory it opens in, so the paths it matches overlap",
      otherTouches: ["extracted/natlan/world/world.json"],
      touches: ["extracted/natlan/*.json"],
    },
    {
      expected: false,
      name: "reads a glob as no overlap with a path outside the directory it opens in",
      otherTouches: ["extracted/liyue/world.json"],
      touches: ["extracted/natlan/**"],
    },
    {
      expected: true,
      name: "reads a glob wildcarded mid-name as the directory holding it",
      otherTouches: ["packages/foobar.ts"],
      touches: ["packages/foo*.ts"],
    },
    {
      expected: true,
      name: "reads a bare wildcard as the directory holding its matches",
      otherTouches: ["README.md"],
      touches: ["*.md"],
    },
    { expected: false, name: "reads an empty touch set as overlapping nothing", otherTouches: ["a.ts"], touches: [] },
  ])("$name", ({ expected, otherTouches, touches }) => {
    expect.hasAssertions();

    expect(checkTouchesOverlap(touches, otherTouches)).toBe(expected);
  });
});
