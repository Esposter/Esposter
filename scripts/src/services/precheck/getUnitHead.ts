import { getBacktickedTokens } from "#src/services/citations/getBacktickedTokens";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";

// The path a unit starts at, its directory or its first path, which a rewording of the unit keeps
export const getUnitHead = (unit: string): string => getBacktickedTokens(unit)[0] ?? normalizeLedgerUnit(unit);
