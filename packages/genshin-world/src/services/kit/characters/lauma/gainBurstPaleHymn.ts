import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  BURST_ID,
  BURST_SECONDS,
  LAUMA_PALE_HYMN_BURST_ID,
  MOON_SONG_DEW_ID,
  PALE_HYMN_BURST_STACKS,
  PALE_HYMN_SECONDS,
} from "#src/services/kit/characters/lauma/constants";
import { giveMoonSong } from "#src/services/kit/characters/lauma/giveMoonSong";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { countKitResource } from "#src/services/kit/effects/countKitResource";

// Her burst's gain 96 frames in: the burst is up for its 15 seconds, the burst's Pale Hymn is 18, and a Moon Song Dew
// That waited for the burst gives its Pale Hymn now
export const gainBurstPaleHymn = (kitEffectState: KitEffectState, characterId: number): void => {
  addKitStatus(kitEffectState, characterId, { id: BURST_ID, secondsRemaining: BURST_SECONDS });
  addKitStatus(kitEffectState, characterId, {
    id: LAUMA_PALE_HYMN_BURST_ID,
    secondsRemaining: PALE_HYMN_SECONDS,
    stacks: PALE_HYMN_BURST_STACKS,
  });
  giveMoonSong(kitEffectState, characterId, countKitResource(kitEffectState.effects, characterId, MOON_SONG_DEW_ID));
};
