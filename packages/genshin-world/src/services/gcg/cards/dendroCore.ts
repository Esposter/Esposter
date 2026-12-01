import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import { GCG_DENDRO_CORE_MAX_USAGES } from "#src/services/gcg/constants";
import { createGcgElementBonusCard } from "#src/services/gcg/effects/createGcgElementBonusCard";

const DENDRO_CORE_BONUS = 2;
// Dendro Core: when its side's skill deals Pyro or Electro DMG to the opposing active character, that DMG is two more.
// The core spends its usage, for one usage.
export const dendroCore: GcgCardModule = createGcgElementBonusCard({
  bonus: DENDRO_CORE_BONUS,
  elements: [Element.Pyro, Element.Electro],
  initialUsages: 1,
  maxUsages: GCG_DENDRO_CORE_MAX_USAGES,
});
