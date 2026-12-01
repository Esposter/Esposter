import type { OfferingKind } from "#src/models/offering/OfferingKind";

import { OfferingKind as baseOfferingKind } from "#src/models/offering/OfferingKind";
import { GameTextKey } from "genshin-text";

// The text each offering's prompt is named by, for the offerings the official map places. An offering with no name here
// Has an empty prompt, so a kind joins this map with its point
export const OfferingKindNameKeyMap: Partial<Record<OfferingKind, GameTextKey>> = {
  [baseOfferingKind.AmritaPool]: GameTextKey.AmritaPool,
  [baseOfferingKind.PrimalFlameResonance]: GameTextKey.PrimalFlameResonance,
  [baseOfferingKind.SacredSakura]: GameTextKey.SacredSakura,
  [baseOfferingKind.TonaFlame]: GameTextKey.TonaFlame,
  [baseOfferingKind.TreeOfDreams]: GameTextKey.TreeOfDreams,
};
