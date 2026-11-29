import { assertScopeUnclaimed } from "#src/services/hostedAssets/assertScopeUnclaimed";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { getContentAddress } from "@esposter/shared-node/cache";
import { describe, expect, test } from "vitest";

describe(assertScopeUnclaimed, () => {
  const sha256 = getContentAddress(Buffer.from(TEST_FILENAME));
  const createOtherLock = (scope: string) => ({
    indexes: {},
    objects: { [scope]: { bytes: 1, extension: ".png", scope, sha256 } },
  });

  test("a scope under a prefix another product's lock declares is refused", () => {
    expect.hasAssertions();

    expect(() => {
      assertScopeUnclaimed(`${TEST_FILENAME}/b`, [createOtherLock(TEST_FILENAME)]);
    }).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: a/b, overlaps a, which another product's lock declares]`,
    );
  });

  test("a scope that is the prefix of a scope another product's lock declares is refused", () => {
    expect.hasAssertions();

    expect(() => {
      assertScopeUnclaimed(TEST_FILENAME, [createOtherLock(`${TEST_FILENAME}/b`)]);
    }).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: a, overlaps a/b, which another product's lock declares]`,
    );
  });
});
