import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { checkCanGiveMoonSong } from "#src/services/kit/characters/lauma/checkCanGiveMoonSong";
import { MOON_SONG_DEW_ID, PALE_HYMN_SECONDS } from "#src/services/kit/characters/lauma/constants";
import { giveMoonSongPaleHymn } from "#src/services/kit/characters/lauma/giveMoonSongPaleHymn";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { countKitResource } from "#src/services/kit/effects/countKitResource";

// The Moon Song a Dew spent gives, if her burst is up and has not yet given one, and waits for the burst otherwise
// Dew already waiting is counted in, so each Dew spent adds to the stacks held
export const giveMoonSong = (kitEffectState: KitEffectState, characterId: number, dewCount: number): void => {
  if (dewCount <= 0) return;
  if (checkCanGiveMoonSong(kitEffectState, characterId)) giveMoonSongPaleHymn(kitEffectState, characterId, dewCount);
  else
    addKitStatus(kitEffectState, characterId, {
      id: MOON_SONG_DEW_ID,
      secondsRemaining: PALE_HYMN_SECONDS,
      stacks: countKitResource(kitEffectState.effects, characterId, MOON_SONG_DEW_ID) + dewCount,
    });
};
