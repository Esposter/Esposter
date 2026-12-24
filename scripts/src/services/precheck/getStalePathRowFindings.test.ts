import { getStalePathRowFindings } from "#src/services/precheck/getStalePathRowFindings";
import { describe, expect, test } from "vitest";

describe(getStalePathRowFindings, () => {
  test("a nested file named separately leaves no file for the rest of its directory", () => {
    expect.hasAssertions();

    expect(
      getStalePathRowFindings(
        "q.md",
        "| Unit | Notes |\n| --- | --- |\n| `a/b/c.ts` | note |\n| `a` — the rest | other |\n",
        new Set(["a", "a/b", "a/b/c.ts"]),
      ),
    ).toStrictEqual(["stale row a in q.md: other rows already cover every file under it"]);
  });

  test("a row naming a path no tracked file is at or under is a finding, and a held file or folder is not", () => {
    expect.hasAssertions();
    expect(
      getStalePathRowFindings(
        "q.md",
        "| Unit | Notes |\n| --- | --- |\n| `a`, `gone` | note |\n| `b/c.ts` | note |\n",
        new Set(["a", "a/x.ts", "b", "b/c.ts"]),
      ),
    ).toStrictEqual(["stale row gone in q.md: no tracked file is at or under it, so respell the row or remove it"]);
  });
});
