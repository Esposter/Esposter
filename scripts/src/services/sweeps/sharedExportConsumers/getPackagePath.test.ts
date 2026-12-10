import { getPackagePath } from "#src/services/sweeps/sharedExportConsumers/getPackagePath";
import { describe, expect, test } from "vitest";

describe(getPackagePath, () => {
  test("takes the package from a path however deep the file sits", () => {
    expect.hasAssertions();

    expect(getPackagePath("packages/a/b/a.ts")).toBe("packages/a");
  });

  test("takes the same package from a file directly inside it", () => {
    expect.hasAssertions();

    expect(getPackagePath("packages/a/package.json")).toBe("packages/a");
  });
});
