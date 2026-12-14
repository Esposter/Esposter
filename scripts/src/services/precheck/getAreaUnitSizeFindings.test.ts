import { getAreaUnitSizeFindings } from "#src/services/precheck/getAreaUnitSizeFindings";
import { LEDGER_AREA_DIRECTORY } from "#src/services/sweeps/constants";
import { UNIT_DATA_FILE_CAP, UNIT_LINE_CAP } from "#src/services/sweeps/ledgerCoverage/constants";
import { describe, expect, test } from "vitest";

describe(getAreaUnitSizeFindings, () => {
  const unit = "`a`";
  const area = "a";
  // A unit of `dataFiles` data files, where the first also holds all `lines` of code
  const getFindings = (dataFiles: number, lines: number) => {
    const paths = Array.from({ length: dataFiles }, (_value, index) => `f${index}.ts`);
    return getAreaUnitSizeFindings({ [area]: [unit] }, [], new Map([[unit, paths]]), (path) => ({
      dataFiles: 1,
      lines: path === "f0.ts" ? lines : 0,
    }));
  };

  test("finds nothing for a unit at the cap", () => {
    expect.hasAssertions();

    expect(getFindings(UNIT_DATA_FILE_CAP, UNIT_LINE_CAP)).toStrictEqual([]);
  });

  test.each([
    [UNIT_DATA_FILE_CAP + 1, 0],
    [1, UNIT_LINE_CAP + 1],
  ])("names a unit past the cap at %i data files and %i code lines", (dataFiles, lines) => {
    expect.hasAssertions();

    expect(getFindings(dataFiles, lines)).toStrictEqual([
      `oversized unit ${unit} in ${LEDGER_AREA_DIRECTORY}/${area}.md: ${dataFiles} data files and ${lines} code lines, past the cap of ${UNIT_DATA_FILE_CAP} data files and ${UNIT_LINE_CAP} lines, so split it at its directory boundaries`,
    ]);
  });
});
