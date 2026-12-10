import { resolveFolders } from "#src/services/fleet/data/resolveFolders";
import { describe, expect, test } from "vitest";

describe(resolveFolders, () => {
  test("splits the comma-separated folders", () => {
    expect.hasAssertions();

    expect(resolveFolders("a, b")).toStrictEqual(["a", "b"]);
  });

  test("refuses frames and tmp, which are never copied", () => {
    expect.hasAssertions();

    expect(() => resolveFolders("a,frames")).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: fleet data, frames are never copied]`,
    );
  });

  test("refuses a name the peer's shell would split, since it is not a plain folder name", () => {
    expect.hasAssertions();

    expect(() => resolveFolders("a,a b")).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: fleet data, a b are not plain folder names of letters, digits, dashes and underscores]`,
    );
  });
});
