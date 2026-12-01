import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEvent } from "#src/models/kit/KitEvent";

import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import {
  ASCENSION_4_COOLDOWN_STATUS_ID,
  ASCENSION_4_ENERGY,
  ASCENSION_4_INTERNAL_COOLDOWN_SECONDS,
  ASCENSION_4_MAXIMUM_TRIGGERS,
  ASCENSION_4_STATUS_ID,
} from "#src/services/kit/characters/ororon/constants";
import { ASCENSION_4 } from "#src/services/kit/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

export const onKitEvent = (
  event: KitEvent,
  { activeCombatant, kitEffectState, party }: KitContext,
  combatant: Combatant,
): void => {
  if (event.kind !== KitEventKind.DamageTaken || combatant.ascension < ASCENSION_4) return;
  const { attackTag, striker } = event;
  if (striker.characterId !== activeCombatant.characterId) return;
  if (
    attackTag !== AttackTag.NormalAttack &&
    attackTag !== AttackTag.ChargedAttack &&
    attackTag !== AttackTag.PlungingAttack
  )
    return;
  const status = findKitStatus(kitEffectState.effects, combatant.characterId, ASCENSION_4_STATUS_ID);
  if (
    status === undefined ||
    !startKitCooldown(
      kitEffectState,
      combatant.characterId,
      ASCENSION_4_COOLDOWN_STATUS_ID,
      ASCENSION_4_INTERNAL_COOLDOWN_SECONDS,
    )
  )
    return;
  gainPartyMemberEnergy(party, activeCombatant, ASCENSION_4_ENERGY);
  if (activeCombatant.characterId !== combatant.characterId)
    gainPartyMemberEnergy(party, combatant, ASCENSION_4_ENERGY);
  const triggers = (status.stacks ?? 0) + 1;
  if (triggers < ASCENSION_4_MAXIMUM_TRIGGERS) addKitEffect(kitEffectState, { ...status, stacks: triggers });
  else removeKitEffects(kitEffectState, (effect) => effect === status);
};
