import type { InventoryItem } from "#src/models/inventory/InventoryItem";

import { DestroyRule } from "#src/models/inventory/DestroyRule";

// A lock protects the individual piece even when its definition would allow destruction.
export const checkIsInventoryItemDestroyable = ({ artifact, definition }: InventoryItem): boolean =>
  !artifact?.isLocked && definition.destroyRule === DestroyRule.ReturnMaterial;
