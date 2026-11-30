import type { KitContext } from "#src/models/kit/KitContext";

import { Attribute } from "#src/models/character/Attribute";
import {
  PROSECUTION_EDICT_ATTACK_SHARE,
  PROSECUTION_EDICT_ID,
} from "#src/services/kit/characters/wriothesley/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Sets the stacks Prosecution Edict holds and the ATK share its buff gives for them.
// Both last as long as the edict does.
export const setProsecutionEdictStacks = (context: KitContext, characterId: number, stacks: number): void => {
  const edict = findKitStatus(context.kitEffectState.effects, characterId, PROSECUTION_EDICT_ID);
  if (!edict) return;
  const { secondsRemaining } = edict;
  addKitStatus(context.kitEffectState, characterId, { id: PROSECUTION_EDICT_ID, secondsRemaining, stacks });
  buffKitMember(context.kitEffectState, characterId, {
    amount: PROSECUTION_EDICT_ATTACK_SHARE * stacks,
    attribute: Attribute.AttackPercent,
    secondsRemaining,
    source: PROSECUTION_EDICT_ID,
  });
};
