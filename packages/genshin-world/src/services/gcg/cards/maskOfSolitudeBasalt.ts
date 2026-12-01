import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import { MASK_OF_SOLITUDE_BASALT_ID } from "#src/services/gcg/cards/constants";
import { createGcgElementCostReduction } from "#src/services/gcg/effects/createGcgElementCostReduction";

// Mask of Solitude Basalt: once a round, a talent card played or a skill used spends one Geo die less
export const maskOfSolitudeBasalt: GcgCardModule = createGcgElementCostReduction(
  MASK_OF_SOLITUDE_BASALT_ID,
  Element.Geo,
);
