import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { parseNames } from "#src/services/shared/parseNames";
import { describe, expect, test } from "vitest";

describe(parseNames, () => {
  test("parses comma-separated names, dropping empty entries", () => {
    expect.hasAssertions();

    expect(parseNames(" a,,b ", TEST_FILENAME)).toStrictEqual(["a", "b"]);
  });

  test("rejects a value that names nothing", () => {
    expect.hasAssertions();

    expect(() => parseNames(" , ", TEST_FILENAME)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a,  ,  names nothing]`,
    );
  });
});
