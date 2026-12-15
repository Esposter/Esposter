import { ledgerJudgementSchema } from "#src/models/sweeps/ledgerCoverage/LedgerJudgement";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { checkIsLedgerCellClean } from "#src/services/sweeps/ledgerCoverage/checkIsLedgerCellClean";
import { describe, expect, test } from "vitest";

describe(checkIsLedgerCellClean, () => {
  test("a reader's clean verdict does not clear a cell whose judgement holds a finding", () => {
    expect.hasAssertions();

    const judgement = ledgerJudgementSchema.parse({
      files: 1,
      findings: [{ file: TEST_FILENAME, fix: " ", kind: "defect", line: 3, what: " " }],
      ledger: "naming",
      unit: TEST_FILENAME,
    });

    expect(checkIsLedgerCellClean({ judgements: [judgement], ledger: "naming", unit: TEST_FILENAME })).toBe(false);
  });
});
