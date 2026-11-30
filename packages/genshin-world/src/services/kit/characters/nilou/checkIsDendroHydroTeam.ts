import type { DeployedCombatant } from "#src/models/kit/DeployedCombatant";

import { Element } from "#src/models/shared/Element";

// A team with a Dendro member among it and no member that is neither Dendro nor Hydro, the team gcsim's asc.go sets the
// Bounty on
export const checkIsDendroHydroTeam = (members: DeployedCombatant[]): boolean =>
  members.some(({ element }) => element === Element.Dendro) &&
  members.every(({ element }) => element === Element.Dendro || element === Element.Hydro);
