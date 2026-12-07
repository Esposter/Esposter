import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { describe, expect, test } from "vitest";

describe(formatBytes, () => {
  test("a size just under a gigabyte reads as one, never as a thousand megabytes", () => {
    expect.hasAssertions();

    expect(formatBytes(999_999_999)).toBe("1.0 GB");
  });
});
