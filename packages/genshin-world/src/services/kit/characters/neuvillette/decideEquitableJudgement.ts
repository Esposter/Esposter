import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";

import {
  DECIDED_FRAMES,
  DRAIN_FRAMES,
  DRAIN_HEALTH_SHARE,
  DRAIN_HEALTH_SHARE_FLOOR,
  DROPLET_HEAL_FRAMES,
  DROPLET_HEAL_HEALTH_SHARE,
  END_LAG_FRAMES,
  INITIAL_LEGAL_EVALUATION_FRAMES,
  JUDGEMENT_FRAMES,
  LEGAL_EVALUATION_REDUCTION_FRAMES,
  MAX_PICKED_UP_DROPLETS,
} from "#src/services/kit/characters/neuvillette/constants";
import { checkIsInSourcewaterPickupArea } from "#src/services/kit/checkIsInSourcewaterPickupArea";
import { absorbSourcewaterDroplets } from "#src/services/kit/effects/absorbSourcewaterDroplets";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";
import { takeOne } from "@esposter/shared";

// Decides the judgement's length as it starts, once its legal evaluation has picked up the droplets: it queues the
// Waves, the drains and the droplets' heals from that moment, and returns the frames the charge lasts. The waves are
// Read as the named list of the judgement's hits, whose hitmarks run from the start of the judgement
export const decideEquitableJudgement = (context: KitContext, waves: KitHit[]): number => {
  const { activeCombatant, body, characterIdCombatantMap, kitEffectState, party } = context;
  const { characterId } = activeCombatant;
  const maxHealth = getKitMaxHealth(activeCombatant, kitEffectState.effects, party, characterIdCombatantMap);
  const pickedUp = absorbSourcewaterDroplets(
    kitEffectState,
    characterId,
    (centre) => checkIsInSourcewaterPickupArea(body, centre),
    MAX_PICKED_UP_DROPLETS,
  );
  for (let index = 0; index < pickedUp; index++)
    scheduleKitTask(kitEffectState, characterId, DROPLET_HEAL_FRAMES / KIT_FRAMES_PER_SECOND, (tick) => {
      changeKitMemberHealth(tick, activeCombatant, characterId, DROPLET_HEAL_HEALTH_SHARE * maxHealth);
    });
  const legalEvaluationFrames = INITIAL_LEGAL_EVALUATION_FRAMES - takeOne(LEGAL_EVALUATION_REDUCTION_FRAMES, pickedUp);
  for (const wave of waves)
    scheduleKitTask(
      kitEffectState,
      characterId,
      legalEvaluationFrames / KIT_FRAMES_PER_SECOND + wave.hitmarkSeconds,
      (tick) => {
        queueKitPassiveHit(tick, activeCombatant, wave);
      },
    );
  for (const frames of DRAIN_FRAMES)
    scheduleKitTask(kitEffectState, characterId, (legalEvaluationFrames + frames) / KIT_FRAMES_PER_SECOND, (tick) => {
      if (getPartyMember(tick.party, characterId).healthShare > DRAIN_HEALTH_SHARE_FLOOR)
        changeKitMemberHealth(tick, activeCombatant, characterId, -DRAIN_HEALTH_SHARE * maxHealth);
    });
  return (DECIDED_FRAMES + legalEvaluationFrames + JUDGEMENT_FRAMES + END_LAG_FRAMES) / KIT_FRAMES_PER_SECOND;
};
