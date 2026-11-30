import type { Combatant } from "#src/models/kit/Combatant";

import { describe } from "vitest";

// A combatant whose kit is a Moonsign benediction, the member a team's Ascendant Gleam counts.
// Its constellation count is the one given, or its own when none is given.
export const withMoonsignBenediction = (
  combatant: Combatant,
  constellationCount = combatant.constellationCount,
): Combatant => ({
  ...combatant,
  constellationCount,
  kit: { ...combatant.kit, moonsignBenediction: { getBaseDamageBonus: () => 0, lunarReactionTypes: [] } },
});

describe.todo("withMoonsignBenediction");
