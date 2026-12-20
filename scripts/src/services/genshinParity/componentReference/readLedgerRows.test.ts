import { readLedgerRows } from "#src/services/genshinParity/componentReference/readLedgerRows";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(readLedgerRows, () => {
  const FIRST = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}a`;
  const SECOND = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}b`;
  const THIRD = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}c`;
  const NOTED = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}d`;

  test("reads every folder a unit cell names, and each row's notes, but no folder from the header or the notes", () => {
    expect.hasAssertions();

    expect(
      readLedgerRows(
        `| Unit | Notes |\n| --- | --- |\n| \`${FIRST}\`, \`${SECOND}\` | note \`${NOTED}\` |\n| \`${THIRD}\` | other |\n`,
      ),
    ).toStrictEqual([
      { folders: [FIRST, SECOND], notes: `note \`${NOTED}\`` },
      { folders: [THIRD], notes: "other" },
    ]);
  });
});
