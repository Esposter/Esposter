import { formatResumeRows } from "#src/services/resume/formatResumeRows";
import { describe, expect, test } from "vitest";

describe(formatResumeRows, () => {
  test("prints ok, an error, and items with a repeated action once", () => {
    expect.hasAssertions();
    expect(
      formatResumeRows([
        { error: "", items: [], name: "a" },
        { error: "b", items: [], name: "c" },
        {
          error: "",
          items: [
            { action: "d", text: "a" },
            { action: "d", text: "b" },
          ],
          name: "e",
        },
      ]),
    ).toStrictEqual([
      "check  state     action",
      "-----  --------  ------",
      "a      ok",
      "c      error: b",
      "e      a         d",
      "       b",
    ]);
  });
});
