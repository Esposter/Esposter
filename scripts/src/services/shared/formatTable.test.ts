import { formatTable } from "#src/services/shared/formatTable";
import { describe, expect, test } from "vitest";

describe(formatTable, () => {
  test("aligns each column to its widest cell under an underlined header", () => {
    expect.hasAssertions();

    expect(
      formatTable(
        ["id", "age"],
        [
          ["pc", "3 min"],
          ["macbook", "12 min"],
        ],
      ),
    ).toStrictEqual(["id       age", "-------  ------", "pc       3 min", "macbook  12 min"]);
  });
});
