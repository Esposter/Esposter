import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { rankReasons } from "#src/services/sweeps/directives/rankReasons";
import { readDirectives } from "#src/services/sweeps/directives/readDirectives";
import { describe, expect, test } from "vitest";

describe(rankReasons, () => {
  test("a reason repeated across files", () => {
    expect.hasAssertions();

    const { directives } = readDirectives([
      { path: `${TEST_FILENAME}.ts`, text: "// oxlint-disable-next-line no-debugger -- reason\ndebugger;" },
      {
        path: `${TEST_FILENAME}/${TEST_FILENAME}.ts`,
        text: "// oxlint-disable-next-line no-debugger -- reason\ndebugger;",
      },
    ]);

    expect(rankReasons(directives)).toStrictEqual([{ count: 2, reason: "reason", rule: "no-debugger" }]);
  });

  test("a reason that differs only in line wrapping", () => {
    expect.hasAssertions();

    const { directives } = readDirectives([
      {
        path: `${TEST_FILENAME}.ts`,
        text: "/* oxlint-disable-next-line no-debugger -- reason and\n * more */\ndebugger;",
      },
      {
        path: `${TEST_FILENAME}/${TEST_FILENAME}.ts`,
        text: "/* oxlint-disable-next-line no-debugger -- reason\n * and more */\ndebugger;",
      },
    ]);

    expect(rankReasons(directives)).toStrictEqual([{ count: 2, reason: "reason and more", rule: "no-debugger" }]);
  });
});
