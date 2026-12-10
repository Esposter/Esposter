import { getRecordPath } from "#src/services/genshinParity/reference/getRecordPath";
import { describe, expect, test } from "vitest";

describe(getRecordPath, () => {
  test("writes a Windows-style relative path with forward slashes", () => {
    expect.hasAssertions();

    expect(getRecordPath(String.raw`a\b\c.bin`)).toBe("a/b/c.bin");
  });

  test("keeps a relative path already written with forward slashes", () => {
    expect.hasAssertions();

    expect(getRecordPath("a/b.json")).toBe("a/b.json");
  });
});
