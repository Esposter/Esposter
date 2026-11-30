import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { checkIsLionsFangAfter } from "#src/services/kit/characters/jean/checkIsLionsFangAfter";
import { checkIsLionsFangField } from "#src/services/kit/characters/jean/checkIsLionsFangField";
import {
  LIONS_FANG_AFTER_ID,
  LIONS_FANG_AFTER_SECONDS,
  LIONS_FANG_AFTER_STRIKES,
  LIONS_FANG_DAMAGE_REDUCTION,
} from "#src/services/kit/characters/jean/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";

// Starts a character's cut after leaving the field, for 10 seconds or its 3 strikes, which replaces any it holds
export const startLionsFangAfter = (kitEffectState: KitEffectState, characterId: number): void => {
  removeKitEffects(
    kitEffectState,
    (effect) => checkIsLionsFangAfter(effect, characterId) || checkIsLionsFangField(effect, characterId),
  );
  buffKitMember(kitEffectState, characterId, {
    amount: LIONS_FANG_DAMAGE_REDUCTION,
    attribute: Attribute.DamageReduction,
    secondsRemaining: LIONS_FANG_AFTER_SECONDS,
    source: LIONS_FANG_AFTER_ID,
  });
  addKitStatus(kitEffectState, characterId, {
    id: LIONS_FANG_AFTER_ID,
    secondsRemaining: LIONS_FANG_AFTER_SECONDS,
    stacks: LIONS_FANG_AFTER_STRIKES,
  });
};
