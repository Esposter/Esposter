import type { ArtifactSetBonus } from "#src/models/artifact/ArtifactSetBonus";
import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { UNBOUNDED_FIELD_RADIUS } from "#src/services/kit/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { takeOne } from "@esposter/shared";

const ADVENTURER_FIELD_ID = "adventurer";
// Adventurer's four-piece bonus, its seconds, its tick interval and the share of its wearer's Max HP each tick
// Restores, in the set table's order. A chest opened in the world restores that share to its wearer on each tick of a
// Field with no edge, for those seconds, raised by the Healing Bonuses as every heal is. Only a wearer's kit carries
// This module, so an opened chest restores no other member. A chest opened while the restoration runs restarts it, so
// Two chests never restore at once
export const createAdventurerSetModule = ({ params }: ArtifactSetBonus): PassiveModule => {
  const seconds = takeOne(params, 0);
  const tickIntervalSeconds = takeOne(params, 1);
  const healedHealthShare = takeOne(params, 2);
  return {
    onKitEvent: (event, { body: { position }, kitEffectState }, combatant) => {
      if (event.kind !== KitEventKind.ChestOpened) return;
      kitEffectState.effects = kitEffectState.effects.filter(
        (effect) =>
          !(
            effect.kind === KitEffectKind.Field &&
            effect.id === ADVENTURER_FIELD_ID &&
            effect.characterId === combatant.characterId
          ),
      );
      addKitEffect(kitEffectState, {
        centre: { x: position.x, z: position.z },
        characterId: combatant.characterId,
        id: ADVENTURER_FIELD_ID,
        kind: KitEffectKind.Field,
        nextTickSeconds: tickIntervalSeconds,
        onTick: (context) => {
          const maxHealth = getKitMaxHealth(
            combatant,
            context.kitEffectState.effects,
            context.party,
            context.characterIdCombatantMap,
          );
          changeKitMemberHealth(context, combatant, combatant.characterId, healedHealthShare * maxHealth);
        },
        radius: UNBOUNDED_FIELD_RADIUS,
        secondsRemaining: seconds,
        tickIndex: 0,
        tickIntervalSeconds,
      });
    },
  };
};
