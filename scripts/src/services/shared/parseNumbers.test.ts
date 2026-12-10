import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { describe, expect, test } from "vitest";

describe(parseNumbers, () => {
  test("parses comma-separated numbers", () => {
    expect.hasAssertions();

    expect(parseNumbers("0,-1.5", TEST_FILENAME, 2)).toStrictEqual([0, -1.5]);
  });

  test("parses numbers split on the separator given", () => {
    expect.hasAssertions();

    expect(parseNumbers("26.4", TEST_FILENAME, undefined, ".")).toStrictEqual([26, 4]);
    expect(parseNumbers("12  3", TEST_FILENAME, 2, /\s+/u)).toStrictEqual([12, 3]);
  });

  test("rejects a count other than the one given", () => {
    expect.hasAssertions();

    expect(() => parseNumbers("0", TEST_FILENAME, 2)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, 0 is not 2 numbers split by ,]`,
    );
  });

  test("rejects an entry that is not a number", () => {
    expect.hasAssertions();

    expect(() => parseNumbers("0,a", TEST_FILENAME)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, 0,a holds a, not a number]`,
    );
  });

  test("rejects an empty entry", () => {
    expect.hasAssertions();

    expect(() => parseNumbers("0,", TEST_FILENAME)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, 0, holds an empty entry, not a number]`,
    );
  });
});
