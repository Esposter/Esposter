import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import { GCG_CATALYZING_FIELD_MAX_USAGES } from "#src/services/gcg/constants";
import { createGcgElementBonusCard } from "#src/services/gcg/effects/createGcgElementBonusCard";

const CATALYZING_FIELD_BONUS = 1;
// Catalyzing Field: when its side's skill deals Dendro or Electro DMG to the opposing active character, that DMG is one
// More and the field spends a usage, for two usages
export const catalyzingField: GcgCardModule = createGcgElementBonusCard({
  bonus: CATALYZING_FIELD_BONUS,
  elements: [Element.Dendro, Element.Electro],
  initialUsages: 2,
  maxUsages: GCG_CATALYZING_FIELD_MAX_USAGES,
});
