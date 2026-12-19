import { parseDirectoryListing } from "#src/services/fleet/data/parseDirectoryListing";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(parseDirectoryListing, () => {
  test("keeps a directory and a file named as an ISO datetime strings", () => {
    expect.hasAssertions();

    const listing = {
      directory: new Date(0).toISOString(),
      files: [{ name: new Date(0).toISOString(), sha256: "a".repeat(64), size: 1 }],
    };

    expect(parseDirectoryListing(JSON.stringify(listing))).toStrictEqual(listing);
  });

  test("refuses a directory that climbs out of the parity directory", () => {
    expect.hasAssertions();

    const listing = { directory: `../${TEST_FILENAME}`, files: [] };

    expect(() => parseDirectoryListing(JSON.stringify(listing))).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: listing, the peer's listing line is malformed]`,
    );
  });
});
