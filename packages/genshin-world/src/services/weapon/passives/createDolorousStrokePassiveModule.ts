import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { checkIsKitSecretRite } from "#src/services/kit/checkIsKitSecretRite";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { endKitStatus } from "#src/services/kit/effects/endKitStatus";
import { extendKitStatus } from "#src/services/kit/effects/extendKitStatus";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import {
  DOLOROUS_STROKE_ATTACK_TAGS,
  DOLOROUS_STROKE_SKILL_TAGS,
  IRREPARABLE_ID,
  UNFORGIVABLE_ID,
} from "#src/services/weapon/passives/constants";
import { getExtendedStatus } from "#src/services/weapon/passives/getExtendedStatus";
import { takeOne } from "@esposter/shared";

const PATH_OF_CONFLICT_ID = "pathOfConflict";
// Dolorous Stroke (Disaster and Remorse) at its rank: the wielder's Elemental Skill gives it Path of Conflict for the
// Rank's seconds, and Unforgivable and Irreparable for the rank's shorter seconds, once every rank's cooldown, all
// Three ended as it leaves the field. Unforgivable raises the DMG of its normal and charged attacks, and Irreparable of
// Its skill and burst, by the rank's amounts, and by the rank's share more while the team holds Hexerei: Secret Rite.
// While the Path holds, a normal or charged attack hit of its own extends Irreparable, and a skill or burst hit
// Unforgivable, by the rank's extension, each once every 0.1 seconds, and the Path's end ends both, as gcsim's
// Disasterandremorse.go queues their removal as the Path runs out
export const createDolorousStrokePassiveModule = (params: number[]): PassiveModule => {
  const pathOfConflictSeconds = takeOne(params, 0);
  const seconds = takeOne(params, 1);
  const attackDamageBonus = takeOne(params, 2);
  const skillDamageBonus = takeOne(params, 3);
  const extensionSeconds = takeOne(params, 4);
  const secretRiteShare = takeOne(params, 5);
  const cooldownSeconds = takeOne(params, 6);
  return {
    getStrikeDamageBonus: ({ attackTag, combatant }, _enemy, party, effects) => {
      const { characterId } = combatant;
      const getMultiplier = () => (checkIsKitSecretRite(getDeployedCharacterIds(party)) ? 1 + secretRiteShare : 1);
      if (DOLOROUS_STROKE_ATTACK_TAGS.has(attackTag) && checkIsKitStatusActive(effects, characterId, UNFORGIVABLE_ID))
        return attackDamageBonus * getMultiplier();
      if (DOLOROUS_STROKE_SKILL_TAGS.has(attackTag) && checkIsKitStatusActive(effects, characterId, IRREPARABLE_ID))
        return skillDamageBonus * getMultiplier();
      return 0;
    },
    onKitEvent: (event, { kitEffectState }, { characterId }) => {
      if (event.kind === KitEventKind.SkillUsed) {
        if (
          event.characterId !== characterId ||
          !startKitCooldown(kitEffectState, characterId, "pathOfConflictCooldown", cooldownSeconds)
        )
          return;
        addKitStatus(kitEffectState, characterId, {
          id: PATH_OF_CONFLICT_ID,
          isEndedOnSwap: true,
          secondsRemaining: pathOfConflictSeconds,
        });
        for (const id of [UNFORGIVABLE_ID, IRREPARABLE_ID])
          addKitStatus(kitEffectState, characterId, { id, isEndedOnSwap: true, secondsRemaining: seconds });
        return;
      }
      if (event.kind === KitEventKind.EffectExpired) {
        const { effect } = event;
        if (
          effect.kind !== KitEffectKind.Status ||
          effect.characterId !== characterId ||
          effect.id !== PATH_OF_CONFLICT_ID
        )
          return;
        for (const id of [UNFORGIVABLE_ID, IRREPARABLE_ID]) endKitStatus(kitEffectState, characterId, id);
        return;
      }
      if (
        event.kind !== KitEventKind.EnemyHit ||
        event.striker.characterId !== characterId ||
        !checkIsKitStatusActive(kitEffectState.effects, characterId, PATH_OF_CONFLICT_ID)
      )
        return;
      const extendedStatus = getExtendedStatus(event.attackTag);
      // The seconds between two extensions of either kind, the text's own figure, as gcsim's 0.1 s statuses hold them
      if (!extendedStatus || !startKitCooldown(kitEffectState, characterId, extendedStatus.cooldownId, 0.1)) return;
      extendKitStatus(kitEffectState, characterId, extendedStatus.id, {
        maximumSeconds: Number.POSITIVE_INFINITY,
        seconds: extensionSeconds,
      });
    },
  };
};
