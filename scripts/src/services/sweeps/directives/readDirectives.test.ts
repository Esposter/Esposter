import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { readDirectives } from "#src/services/sweeps/directives/readDirectives";
import { tallyDirectives } from "#src/services/sweeps/directives/tallyDirectives";
import { describe, expect, test } from "vitest";

describe(readDirectives, () => {
  test("counting the directives of one rule", () => {
    expect.hasAssertions();

    const { directives, unparsedPaths } = readDirectives([
      {
        path: `${TEST_FILENAME}.ts`,
        text: [
          "// oxlint-disable-next-line no-debugger -- reason",
          "debugger;",
          "/* oxlint-disable no-debugger -- reason */",
          "debugger;",
          "/* oxlint-enable no-debugger */",
        ].join("\n"),
      },
      {
        path: `${TEST_FILENAME}/${TEST_FILENAME}.ts`,
        text: [
          ["/* eslint", "-disable no-debugger */"].join(""),
          "// oxlint-disable-next-line typescript/no-explicit-any, no-debugger -- reason",
        ].join("\n"),
      },
    ]);

    expect(unparsedPaths).toStrictEqual([]);
    expect(tallyDirectives(directives)).toStrictEqual({
      bareDirectives: { block: 0, file: 0, line: 0, total: 0 },
      directivesByRule: [
        { block: 1, file: 1, line: 2, rule: "no-debugger", total: 4 },
        { block: 0, file: 0, line: 1, rule: "typescript/no-explicit-any", total: 1 },
      ],
    });
  });

  test("a directive naming no rule", () => {
    expect.hasAssertions();

    const { directives } = readDirectives([
      { path: `${TEST_FILENAME}.ts`, text: ["// oxlint-disable-next-line", "debugger;"].join("\n") },
    ]);

    expect(tallyDirectives(directives)).toStrictEqual({
      bareDirectives: { block: 0, file: 0, line: 1, total: 1 },
      directivesByRule: [],
    });
  });

  test("a directive quoted inside a fixture is not counted", () => {
    expect.hasAssertions();

    const { directives, unparsedPaths } = readDirectives([
      {
        path: `${TEST_FILENAME}.ts`,
        text: [
          'const fixture = "// oxlint-disable-next-line no-debugger -- reason";',
          "const block = `",
          "/* oxlint-disable */",
          "`;",
        ].join("\n"),
      },
    ]);

    expect(unparsedPaths).toStrictEqual([]);
    expect(directives).toStrictEqual([]);
  });
});
