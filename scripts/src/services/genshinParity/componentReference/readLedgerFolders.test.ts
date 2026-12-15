import { readLedgerFolders } from "#src/services/genshinParity/componentReference/readLedgerFolders";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(readLedgerFolders, () => {
  const FIRST = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}a`;
  const SECOND = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}b`;
  const THIRD = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}c`;
  const NOTED = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}d`;

  test("reads every folder a unit cell names, and no folder from the header or the notes", () => {
    expect.hasAssertions();

    expect(
      readLedgerFolders(
        `| Unit | Notes |\n| --- | --- |\n| \`${FIRST}\`, \`${SECOND}\` | note \`${NOTED}\` |\n| \`${THIRD}\` | other |\n`,
      ),
    ).toStrictEqual([FIRST, SECOND, THIRD]);
  });
});
