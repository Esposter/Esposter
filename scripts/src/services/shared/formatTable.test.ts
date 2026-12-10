import { formatTable } from "#src/services/shared/formatTable";
import { describe, expect, test } from "vitest";

describe(formatTable, () => {
  test("aligns each column to its widest cell under an underlined header", () => {
    expect.hasAssertions();

    expect(
      formatTable(
        ["a", "b"],
        [
          ["c", "d"],
          ["ee", "f"],
        ],
      ),
    ).toStrictEqual(["a   b", "--  -", "c   d", "ee  f"]);
  });
});
