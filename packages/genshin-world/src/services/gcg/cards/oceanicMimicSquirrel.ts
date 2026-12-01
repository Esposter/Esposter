import { Element } from "#src/models/shared/Element";
import { createGcgEndPhaseDamageSummon } from "#src/services/gcg/effects/createGcgEndPhaseDamageSummon";

// Oceanic Mimic: Squirrel, a summon for two usages that deals 2 Hydro DMG at the end phase (the wiki's Oceanid Mimic
// Summoning)
const SQUIRREL_DAMAGE = 2;

export const oceanicMimicSquirrel = createGcgEndPhaseDamageSummon({
  damage: SQUIRREL_DAMAGE,
  damageType: Element.Hydro,
  usages: 2,
});
