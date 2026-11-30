import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { findGcgZoneCardOwner } from "#src/services/gcg/effects/findGcgZoneCardOwner";

// The context a card's reduction is read in, naming the character the card is attached to when it is one's
export const getGcgCardContext = (
  context: GcgEffectContext,
  side: GcgSideState,
  zoneCard: GcgZoneCard,
): GcgEffectContext => ({ ...context, characterIndex: findGcgZoneCardOwner(side.characters, zoneCard) });
