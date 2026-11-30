import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  BURST_ID,
  LAUMA_PALE_HYMN_MOON_SONG_ID,
  MOON_SONG_DEW_ID,
  MOON_SONG_ICD_ID,
  MOON_SONG_PALE_HYMN_PER_DEW,
  PALE_HYMN_SECONDS,
} from "#src/services/kit/characters/lauma/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { spendKitResource } from "#src/services/kit/effects/spendKitResource";

// The Moon Song's Pale Hymn, six a Dew spent, restarted for its 15 seconds, and the internal cooldown that keeps it to
// One in each burst, which lasts as long as the burst does
export const giveMoonSongPaleHymn = (kitEffectState: KitEffectState, characterId: number, dewCount: number): void => {
  addKitStatus(kitEffectState, characterId, {
    id: LAUMA_PALE_HYMN_MOON_SONG_ID,
    secondsRemaining: PALE_HYMN_SECONDS,
    stacks: dewCount * MOON_SONG_PALE_HYMN_PER_DEW,
  });
  addKitStatus(kitEffectState, characterId, {
    id: MOON_SONG_ICD_ID,
    secondsRemaining: findKitStatus(kitEffectState.effects, characterId, BURST_ID)?.secondsRemaining ?? 0,
  });
  spendKitResource(kitEffectState, characterId, MOON_SONG_DEW_ID);
};
