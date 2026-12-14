import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";
import type { LedgerSample } from "#src/models/sweeps/ledgerCoverage/LedgerSample";

import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { getSeededRank } from "#src/services/sweeps/ledgerCoverage/getSeededRank";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { compareText, getOrCreate } from "@esposter/shared";

// Rank each unit once across all questions. Each question takes its own prefix before shared reads are merged,
// So a narrow question cannot spend a wider one's sample on the units they share.
export const getLedgerSample = (
  statuses: readonly LedgerCoverage[],
  seed: string,
  sampleSize: number,
): LedgerSample[] => {
  const ranks = new Map<string, string>();
  const questions = statuses
    .map(({ ledger, units }) => ({
      ledger,
      units: units
        .filter(({ state }) => state === UnitState.Open)
        .map(({ unit }) => ({ rank: getOrCreate(ranks, unit, () => getSeededRank(seed, unit)), unit })),
    }))
    .toSorted(
      (firstQuestion, secondQuestion) =>
        firstQuestion.units.length - secondQuestion.units.length ||
        compareText(firstQuestion.ledger, secondQuestion.ledger),
    );

  const samples = new Map<string, string[]>();
  for (const { ledger, units } of questions) {
    const sortedUnits = units.toSorted((firstUnit, secondUnit) => compareText(firstUnit.rank, secondUnit.rank));
    for (const { unit } of sortedUnits.slice(0, sampleSize)) getOrCreate(samples, unit, () => []).push(ledger);
  }
  return Array.from(samples, ([unit, ledgers]) => ({ ledgers, unit: normalizeLedgerUnit(unit) }));
};
