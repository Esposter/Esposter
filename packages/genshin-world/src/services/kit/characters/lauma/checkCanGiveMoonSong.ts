import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { BURST_ID, MOON_SONG_ICD_ID } from "#src/services/kit/characters/lauma/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// Whether a Dew can give the Moon Song now: her burst is up, and the Moon Song has not given one in this burst
export const checkCanGiveMoonSong = ({ effects }: KitEffectState, characterId: number): boolean =>
  checkIsKitStatusActive(effects, characterId, BURST_ID) &&
  !checkIsKitStatusActive(effects, characterId, MOON_SONG_ICD_ID);
