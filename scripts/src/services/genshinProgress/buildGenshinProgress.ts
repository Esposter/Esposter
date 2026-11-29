import type { GenshinProgress } from "#src/models/genshinProgress/GenshinProgress";
import type { GenshinUnit } from "#src/models/genshinProgress/GenshinUnit";
import type { GenshinUnits } from "#src/models/genshinProgress/GenshinUnits";

import { MAX_GENSHIN_PHASE } from "#src/services/fleet/constants";
import { getAreaUnit } from "#src/services/genshinProgress/getAreaUnit";
import { getChangeUnits } from "#src/services/genshinProgress/getChangeUnits";
import { getPhaseChecks } from "#src/services/genshinProgress/getPhaseChecks";
import { getPhaseRows } from "#src/services/genshinProgress/getPhaseRows";
import { getQuestChecks } from "#src/services/genshinProgress/getQuestChecks";
import { getRoadmapUnit } from "#src/services/genshinProgress/getRoadmapUnit";

// Every phase from 0 to the last Genshin phase, with its units by kind and state for this machine's capabilities, and
// Its exit checks, each quest's line among them. A unit that holds no phase is counted apart, so none drops out of the
// Report
export const buildGenshinProgress = (units: GenshinUnits, capabilities: readonly string[]): GenshinProgress => {
  const counted: GenshinUnit[] = [
    ...units.areas.map((area) => getAreaUnit(area, capabilities)),
    ...units.changes.flatMap((change) => getChangeUnits(change, capabilities)),
    ...units.roadmap.items.map((item) => getRoadmapUnit(item, units.scriptedQuests)),
  ];
  const placed = counted.filter(({ phase }) => phase !== undefined);
  return {
    phases: Array.from({ length: MAX_GENSHIN_PHASE + 1 }, (_phase, phase) => {
      const phaseUnits = placed.filter((unit) => unit.phase === phase);
      return {
        checks: [...getPhaseChecks(phase, units.areas, units.exit), ...getQuestChecks(phaseUnits)],
        name: units.roadmap.phaseNameMap.get(phase) ?? "",
        phase,
        rows: getPhaseRows(phaseUnits),
      };
    }),
    unphased: counted.length - placed.length,
  };
};
