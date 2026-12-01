import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import { LAUREL_CORONET_ID } from "#src/services/gcg/cards/constants";
import { createGcgElementCostReduction } from "#src/services/gcg/effects/createGcgElementCostReduction";

// Laurel Coronet: once a round, a talent card played or a skill used spends one Dendro die less
export const laurelCoronet: GcgCardModule = createGcgElementCostReduction(LAUREL_CORONET_ID, Element.Dendro);
