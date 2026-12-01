import { Element } from "#src/models/shared/Element";
import { createGcgEndPhaseDamageSummon } from "#src/services/gcg/effects/createGcgEndPhaseDamageSummon";

const OZ_DAMAGE = 1;

// Oz, which Nightrider summons: at the end phase, 1 Electro DMG, for two usages
export const oz = createGcgEndPhaseDamageSummon({ damage: OZ_DAMAGE, damageType: Element.Electro, usages: 2 });
