import type { Resident } from "#src/models/world/Resident";

import { VendorShopIdMap } from "#src/services/shop/VendorShopIdMap";

// The shop a talk's resident sells from, when the resident is a city vendor the map names, else undefined.
// The talk opens that shop in place of the dialogue.
export const getTalkVendorShopId = (
  talkId: string,
  residents: readonly Resident[],
  vendorShopIdMap: Partial<Record<string, number>> = VendorShopIdMap,
): number | undefined => {
  const resident = residents.find((candidate) => candidate.talkId === talkId);
  return resident ? vendorShopIdMap[resident.id] : undefined;
};
