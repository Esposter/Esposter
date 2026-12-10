import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { parseKeyFilePaths } from "#src/services/shared/parseKeyFilePaths";
import { describe, expect, test } from "vitest";

describe(parseKeyFilePaths, () => {
  const PROPOSAL = [
    "---",
    `title: ${TEST_FILENAME}`,
    "---",
    "",
    `\`${TEST_FILENAME}/${TEST_FILENAME}\``,
    "",
    "## Shape",
    "",
    `| \`${TEST_FILENAME}/${TEST_FILENAME}/${TEST_FILENAME}\` | ${TEST_FILENAME} |`,
    "",
    "## Key files",
    "",
    "| File | Role |",
    "| --- | --- |",
    `| \`${TEST_FILENAME}\` | ${TEST_FILENAME} |`,
    `| \`${TEST_FILENAME}/${TEST_FILENAME}\` | ${TEST_FILENAME} |`,
    "",
    "## Next",
  ].join("\n");

  test("reads the path each row of the Key files table opens on", () => {
    expect.hasAssertions();

    expect(parseKeyFilePaths(PROPOSAL)).toStrictEqual([TEST_FILENAME, `${TEST_FILENAME}/${TEST_FILENAME}`]);
  });

  test("reads a Key files table with no rows as an empty list", () => {
    expect.hasAssertions();

    expect(parseKeyFilePaths("## Key files\n\n| File | Role |\n| --- | --- |")).toStrictEqual([]);
  });

  test("reads a proposal without a Key files table as having no table", () => {
    expect.hasAssertions();

    expect(parseKeyFilePaths("## Shape\n\n| `a` | a |")).toBeUndefined();
  });
});
