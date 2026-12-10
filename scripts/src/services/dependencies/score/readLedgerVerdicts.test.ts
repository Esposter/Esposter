import { readLedgerVerdicts } from "#src/services/dependencies/score/readLedgerVerdicts";
import { describe, expect, test } from "vitest";

describe(readLedgerVerdicts, () => {
  test("maps each backticked package to its verdict cell, skipping the header and separator", () => {
    expect.hasAssertions();

    const ledger = [
      "# a",
      "",
      "| Unit | Verdict | Reason |",
      "| ---- | ------- | ------ |",
      "| `alpha` | Keep — data | a |",
      "| `beta` | Absorb | a |",
      "| `gamma` | — | a |",
    ].join("\n");

    expect(readLedgerVerdicts(ledger)).toStrictEqual(
      new Map([
        ["alpha", "Keep — data"],
        ["beta", "Absorb"],
        ["gamma", "—"],
      ]),
    );
  });

  test("skips a row whose verdict cell is empty rather than storing its padding", () => {
    expect.hasAssertions();

    const ledger = "| `alpha` |  | a |";

    expect(readLedgerVerdicts(ledger)).toStrictEqual(new Map());
  });
});
