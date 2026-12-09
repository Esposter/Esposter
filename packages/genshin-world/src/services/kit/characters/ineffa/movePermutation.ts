import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitEvent } from "#src/models/kit/KitEvent";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { PERMUTATION_SOURCE } from "#src/services/kit/characters/ineffa/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Moves the Parameter Permutation buff off the member who left the field and onto the one who came on, for the seconds
// It has left. Ineffa keeps her own, which is what the buff is kept on while she is in the party
export const movePermutation = (event: KitEvent, kitEffectState: KitEffectState, combatant: Combatant): void => {
  if (event.kind !== KitEventKind.CharacterSwapped) return;
  const permutation = kitEffectState.effects.find(
    (effect): effect is KitBuff =>
      effect.kind === KitEffectKind.Buff &&
      effect.characterId === combatant.characterId &&
      effect.source === PERMUTATION_SOURCE,
  );
  if (!permutation) return;
  if (event.previousCharacterId !== combatant.characterId)
    removeKitEffects(
      kitEffectState,
      (effect) =>
        effect.kind === KitEffectKind.Buff &&
        effect.source === PERMUTATION_SOURCE &&
        effect.characterId === event.previousCharacterId,
    );
  if (event.characterId !== combatant.characterId)
    buffKitMember(kitEffectState, event.characterId, {
      amount: permutation.amount,
      attribute: Attribute.ElementalMastery,
      secondsRemaining: permutation.secondsRemaining,
      source: PERMUTATION_SOURCE,
    });
};
