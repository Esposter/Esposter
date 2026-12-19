import { getDirectoryDigest } from "#src/services/fleet/data/getDirectoryDigest";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(getDirectoryDigest, () => {
  const FILE = { name: TEST_FILENAME, sha256: "a", size: 2 };
  const CHILD = { digest: "b", name: "sub" };

  test("does not depend on the order the files and directories are listed in", () => {
    expect.hasAssertions();

    const other = { ...FILE, name: `${TEST_FILENAME}2` };

    expect(getDirectoryDigest([FILE, other], [CHILD])).toBe(getDirectoryDigest([other, FILE], [CHILD]));
  });

  test("changes when a file's content digest changes", () => {
    expect.hasAssertions();

    const digest = getDirectoryDigest([FILE], []);

    expect(getDirectoryDigest([{ ...FILE, sha256: "b" }], [])).not.toBe(digest);
  });

  test("changes when a child directory's digest changes", () => {
    expect.hasAssertions();

    expect(getDirectoryDigest([], [{ ...CHILD, digest: "c" }])).not.toBe(getDirectoryDigest([], [CHILD]));
  });
});
