import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { LAUMA_PALE_HYMN_BURST_ID, LAUMA_PALE_HYMN_MOON_SONG_ID } from "#src/services/kit/characters/lauma/constants";
import { consumeKitResource } from "#src/services/kit/effects/consumeKitResource";

// A Bloom or Lunar-Bloom reaction spends one Pale Hymn, the Moon Song's before the burst's
export const spendPaleHymn = (kitEffectState: KitEffectState, characterId: number): void => {
  if (!consumeKitResource(kitEffectState, characterId, LAUMA_PALE_HYMN_MOON_SONG_ID, 1))
    consumeKitResource(kitEffectState, characterId, LAUMA_PALE_HYMN_BURST_ID, 1);
};
