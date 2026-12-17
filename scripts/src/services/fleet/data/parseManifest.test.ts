import { parseManifest } from "#src/services/fleet/data/parseManifest";
import { describe, expect, test } from "vitest";

describe(parseManifest, () => {
  test("rejects a timestamp string in place of the directory map", () => {
    expect.hasAssertions();

    expect(() => parseManifest('"2026-01-01T00:00:00.000Z"')).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: manifest, the peer's manifest is not a directory map]`,
    );
  });
});
