import type { ConstellationBuffs } from "#src/models/kit/characters/alhaitham/ConstellationBuffs";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_2_CURSOR_STATUS_ID,
  CONSTELLATION_2_SOURCE_PREFIX,
  HELD_UNTIL_SWAP_SECONDS,
} from "#src/services/kit/characters/alhaitham/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Adds Constellation 2's Elemental Mastery for one Mirror made, on the next of its four sources, as gcsim cycles them
export const addConstellation2Buff = (
  kitEffectState: KitEffectState,
  characterId: number,
  buffs: ConstellationBuffs,
): void => {
  const cursor = findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_2_CURSOR_STATUS_ID)?.stacks ?? 0;
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_2_CURSOR_STATUS_ID,
    secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
    stacks: (cursor + 1) % buffs.constellation2StacksMax,
  });
  buffKitMember(kitEffectState, characterId, {
    amount: buffs.constellation2ElementalMastery,
    attribute: Attribute.ElementalMastery,
    secondsRemaining: buffs.constellation2Seconds,
    source: `${CONSTELLATION_2_SOURCE_PREFIX}${cursor + 1}`,
  });
};
