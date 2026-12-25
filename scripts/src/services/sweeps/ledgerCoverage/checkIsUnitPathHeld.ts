import { UNIT_CELL_REST, UNIT_CELL_SEPARATOR } from "#src/services/sweeps/ledgerCoverage/constants";
import { getChangedPathSet } from "#src/services/sweeps/ledgerCoverage/getChangedPathSet";
import { getUnitPaths } from "#src/services/sweeps/ledgerCoverage/getUnitPaths";

// Both the tracked and changed sets include parent folders. A named file therefore accounts for its parents too,
// While a named folder accounts for every file below it.
export const checkIsUnitPathHeld = (
  path: string,
  unit: string,
  units: readonly string[],
  heldPaths: ReadonlySet<string>,
): boolean => {
  if (!heldPaths.has(path)) return false;
  if (!unit.includes(UNIT_CELL_SEPARATOR) || unit.split(UNIT_CELL_SEPARATOR)[1]?.trim() !== UNIT_CELL_REST) return true;

  const prefix = `${path}/`;
  const named = units.flatMap((other) => getUnitPaths(other)).filter((other) => other.startsWith(prefix));
  const parents = getChangedPathSet(named);
  for (const held of heldPaths)
    if (held.startsWith(prefix) && !parents.has(held) && !named.some((other) => held.startsWith(`${other}/`)))
      return true;
  return false;
};
