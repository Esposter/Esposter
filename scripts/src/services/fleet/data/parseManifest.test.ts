import { parseManifest } from "#src/services/fleet/data/parseManifest";
import { describe, expect, test } from "vitest";

describe(parseManifest, () => {
  test("rejects a timestamp string in place of the directory map", () => {
    expect.hasAssertions();

    expect(() => parseManifest(JSON.stringify(new Date(0).toISOString()))).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: manifest, the peer's manifest is not a directory map]`,
    );
  });
});
