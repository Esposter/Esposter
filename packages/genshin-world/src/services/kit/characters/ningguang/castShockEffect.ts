import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { GroundPoint } from "genshin-engine";

import { SHOCK_EFFECT_SECONDS } from "#src/services/kit/characters/ningguang/constants";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { endPartyMemberSkillCooldown } from "#src/services/party/endPartyMemberSkillCooldown";
import { getPartyMember } from "#src/services/party/getPartyMember";

// Shock Effect: a field with no edge that ticks once as the screen shatters and resets the skill's cooldown if it runs,
// Then stands its 6 seconds. With no cooldown running it resets nothing and ends there, as gcsim marks no reset then
export const castShockEffect = (kitEffectState: KitEffectState, characterId: number, centre: GroundPoint): void => {
  const shockEffect = castKitField(kitEffectState, characterId, centre, {
    nextTickSeconds: 0,
    onTick: ({ party }) => {
      if (getPartyMember(party, characterId).skillCooldownSeconds > 0) endPartyMemberSkillCooldown(party, characterId);
      else shockEffect.secondsRemaining = 0;
    },
    secondsRemaining: SHOCK_EFFECT_SECONDS,
    tickIntervalSeconds: Number.POSITIVE_INFINITY,
  });
};
