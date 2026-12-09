import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitField } from "#src/models/kit/KitField";

import { Attribute } from "#src/models/character/Attribute";
import { checkIsLionsFangAfter } from "#src/services/kit/characters/jean/checkIsLionsFangAfter";
import { checkIsLionsFangField } from "#src/services/kit/characters/jean/checkIsLionsFangField";
import {
  LIONS_FANG_CONSTELLATION,
  LIONS_FANG_DAMAGE_REDUCTION,
  LIONS_FANG_FIELD_SOURCE,
} from "#src/services/kit/characters/jean/constants";
import { startLionsFangAfter } from "#src/services/kit/characters/jean/startLionsFangAfter";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { checkIsInKitField } from "#src/services/kit/effects/checkIsInKitField";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Each step while Dandelion Breeze's field stands, from six constellations, holds the cut on the active character while
// She stands inside the field. A character who held it and is now outside, or no longer active, has left it, so her
// Cut after leaving starts, and a character who enters again takes the cut from the field
export const createLionsFangStep =
  (owner: Combatant) =>
  (context: KitContext, field: KitField): void => {
    if (owner.constellationCount < LIONS_FANG_CONSTELLATION) return;
    const { activeCombatant, body, kitEffectState } = context;
    const activeCharacterId = activeCombatant.characterId;
    const isInside = checkIsInKitField(field, body.position);
    const leavingCharacterIds = kitEffectState.effects.flatMap((effect) =>
      effect.kind === KitEffectKind.Buff &&
      effect.source === LIONS_FANG_FIELD_SOURCE &&
      (!isInside || effect.characterId !== activeCharacterId)
        ? [effect.characterId]
        : [],
    );
    for (const characterId of leavingCharacterIds) startLionsFangAfter(kitEffectState, characterId);
    if (!isInside || kitEffectState.effects.some((effect) => checkIsLionsFangField(effect, activeCharacterId))) return;
    removeKitEffects(kitEffectState, (effect) => checkIsLionsFangAfter(effect, activeCharacterId));
    buffKitMember(kitEffectState, activeCharacterId, {
      amount: LIONS_FANG_DAMAGE_REDUCTION,
      attribute: Attribute.DamageReduction,
      secondsRemaining: field.secondsRemaining,
      source: LIONS_FANG_FIELD_SOURCE,
    });
  };
