import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { Element } from "#src/models/shared/Element";

import { createGcgEndPhaseDamageSummon } from "#src/services/gcg/effects/createGcgEndPhaseDamageSummon";

// A Hilichurl summon: End Phase 1 DMG of its element, and it is spent after its two usages
export const createGcgHilichurlSummon = (element: Element): GcgCardModule =>
  createGcgEndPhaseDamageSummon({ damage: 1, damageType: element, usages: 2 });
