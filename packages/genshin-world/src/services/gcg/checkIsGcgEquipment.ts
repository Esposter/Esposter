import type { GcgCard } from "#src/models/gcg/GcgCard";

import { GCG_EQUIPMENT_CARD_KINDS } from "#src/services/gcg/constants";

export const checkIsGcgEquipment = (card: GcgCard): boolean => GCG_EQUIPMENT_CARD_KINDS.has(card.kind);
