import { readPackageManifest } from "#src/services/readPackageManifest";
import { setupTemporaryDirectory } from "#src/services/setupTemporaryDirectory.test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(readPackageManifest, () => {
  const getPackageDirectory = setupTemporaryDirectory();

  test("fails the read of a manifest whose field is not the type the build reads", () => {
    expect.hasAssertions();

    const packageDirectory = getPackageDirectory();
    writeFileSync(join(packageDirectory, "package.json"), JSON.stringify({ name: 0 }));

    expect(() => readPackageManifest(packageDirectory)).toThrowErrorMatchingInlineSnapshot(`
      [ZodError: [
        {
          "expected": "string",
          "code": "invalid_type",
          "path": [
            "name"
          ],
          "message": "Invalid input: expected string, received number"
        }
      ]]
    `);
  });
});
