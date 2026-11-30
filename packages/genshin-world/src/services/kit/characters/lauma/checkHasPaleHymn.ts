import type { KitEffect } from "#src/models/kit/KitEffect";

import { LAUMA_PALE_HYMN_BURST_ID, LAUMA_PALE_HYMN_MOON_SONG_ID } from "#src/services/kit/characters/lauma/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// Whether the team holds any Pale Hymn, the burst's or Moon Song's
export const checkHasPaleHymn = (effects: readonly KitEffect[], characterId: number): boolean =>
  checkIsKitStatusActive(effects, characterId, LAUMA_PALE_HYMN_BURST_ID) ||
  checkIsKitStatusActive(effects, characterId, LAUMA_PALE_HYMN_MOON_SONG_ID);
