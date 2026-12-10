import { genshinAssetsCommand } from "#src/services/genshinAssets/commands/genshinAssetsCommand";
import { getRecordWriter, RECORD_WRITERS } from "#src/services/genshinParity/reference/recordTable";
import { describe, expect, test } from "vitest";

describe(getRecordWriter, () => {
  test("a record has one writer", () => {
    expect.hasAssertions();

    for (const writer of Object.values(RECORD_WRITERS))
      expect(genshinAssetsCommand.subCommands).toHaveProperty([writer]);
  });

  test("a record with no writer is refused", () => {
    expect.hasAssertions();

    expect(() => getRecordWriter("transfer/mondstadt-gate-walls.zip")).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: transfer/mondstadt-gate-walls.zip, has no row in the record table, so no command writes it and it cannot be packed]`,
    );
  });
});
