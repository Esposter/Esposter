import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitHitbox } from "#src/models/kit/KitHitbox";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { checkIsInKitHitbox } from "#src/services/kit/checkIsInKitHitbox";
import {
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  STRIKE_TARGETING_AREA,
} from "#src/services/kit/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";

export const KAVEH_CHARACTER_ID = 10_000_081;
const BLOOM_DAMAGE_BONUS = 0.6;
const ARTISTIC_INGENUITY_DENDRO_RESISTANCE = 0.5;
const ARTISTIC_INGENUITY_INCOMING_HEALING_BONUS = 0.25;
const ARTISTIC_INGENUITY_BUFF_SECONDS = 3;
// Constellation 6, Pairidaeza's Dreams, as the game's table gives it: during Painted Dome, a Normal, Charged or
// Plunging Attack that hits an enemy queues Pairidaeza's Light on it, 61.8% of his ATK as AoE Dendro DMG, once every 3
// Seconds. The AoE's radius of 4 metres is gcsim's (MIT, v2.47.2) kaveh/cons.go, and the light bursts the Dendro Cores
// Within it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kaveh/cons.go
const PAIRIDAEZA_LIGHT_MULTIPLIER = 0.618;
const PAIRIDAEZA_LIGHT_RADIUS = 4;
const PAIRIDAEZA_LIGHT_ICD_ID = "kaveh-c6-icd";
const PAIRIDAEZA_LIGHT_ICD_SECONDS = 3;
const CONSTELLATION_6_ATTACK_TAGS = new Set<AttackTag | undefined>([
  AttackTag.ChargedAttack,
  AttackTag.NormalAttack,
  AttackTag.PlungingAttack,
]);
// Kaveh's behaviour: Painted Dome's stance widens his strikes for its twelve seconds, which the kit starts with the
// Animation rather than at the hit, and plays the rest of his kit as it stands. The Dendro Cores his skill and burst
// Rupture, Painted Dome's Bloom DMG Bonus and his passives are not built yet. Constellations 1, 2, 4 and 6 are built
export const createKavehKitBehaviour = ({ readSeconds, readStance }: KitRecordReader): KitBehaviour => {
  // The widened strikes stay Normal Attack DMG, gcsim's AttackTagNormal in kaveh/attack.go's Attack
  const paintedDome = readStance("paintedDome");
  const paintedDomeSeconds = readSeconds("paintedDome");
  const pairidazaLightHit: KitHit = {
    element: Element.Dendro,
    gauge: 1,
    hitArea: { ...STRIKE_TARGETING_AREA, radius: PAIRIDAEZA_LIGHT_RADIUS },
    hitmarkSeconds: 0,
    poiseDamage: 0,
    talentMultiplier: PAIRIDAEZA_LIGHT_MULTIPLIER,
  };
  const pairidazaLightHitbox: KitHitbox = {
    offset: { x: 0, z: 0 },
    shape: { kind: "circle", radius: PAIRIDAEZA_LIGHT_RADIUS },
  };
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        enterKitStance(kitEffectState, combatant, paintedDome, paintedDomeSeconds, { isEndedOnSwap: true });
      },
    },
    // Constellation 2, Grace of Royal Roads: his Normal Attack SPD is raised while Painted Dome holds him
    getNormalAttackSpeedBonus: ({ activeCombatant, kitEffectState }) =>
      activeCombatant.constellationCount >= CONSTELLATION_2 &&
      findKitStance(kitEffectState.effects, activeCombatant.characterId)
        ? 0.15
        : 0,
    // Constellation 4 raises each Bloom its character triggers by 60%, as gcsim (MIT) kaveh/cons.go's c4 does on
    // AttackTagBloom
    getPartyReactionBonus: (member, { combatant, reactionType }) =>
      member.characterId === combatant.characterId &&
      member.constellationCount >= CONSTELLATION_4 &&
      reactionType === TransformativeReactionType.Bloom
        ? { damageBonus: BLOOM_DAMAGE_BONUS }
        : {},
    // Constellation 6: a hit of his during Painted Dome queues Pairidaeza's Light on the enemy it strikes, and bursts
    // The Dendro Cores within its radius, as gcsim's cons.go does
    onKitEvent: (event, context, combatant) => {
      const { kitEffectState } = context;
      if (
        combatant.constellationCount < CONSTELLATION_6 ||
        event.kind !== KitEventKind.DamageTaken ||
        event.striker.characterId !== combatant.characterId ||
        !CONSTELLATION_6_ATTACK_TAGS.has(event.attackTag) ||
        findKitStance(kitEffectState.effects, combatant.characterId) === undefined ||
        !startKitCooldown(kitEffectState, combatant.characterId, PAIRIDAEZA_LIGHT_ICD_ID, PAIRIDAEZA_LIGHT_ICD_SECONDS)
      )
        return;
      queueKitPassiveHit(context, combatant, pairidazaLightHit, event.enemy, pairidazaLightHitbox);
      for (const effect of kitEffectState.effects)
        if (
          effect.kind === KitEffectKind.DendroCore &&
          checkIsInKitHitbox(pairidazaLightHitbox, event.enemy.position, effect.position)
        )
          effect.secondsRemaining = 0;
    },
    // Constellation 1's buff is on Kaveh himself
    skill: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        // Constellation 1: after Artistic Ingenuity, Kaveh gains 50% Dendro RES and 25% Incoming Healing
        // Bonus for three Seconds, as the wiki gives it. Gcsim (MIT) models only the healing, so the
        // RES is the wiki's alone
        if (combatant.constellationCount < CONSTELLATION_1) return;
        buffKitMember(kitEffectState, combatant.characterId, {
          amount: ARTISTIC_INGENUITY_DENDRO_RESISTANCE,
          attribute: Attribute.DendroResistance,
          secondsRemaining: ARTISTIC_INGENUITY_BUFF_SECONDS,
        });
        buffKitMember(kitEffectState, combatant.characterId, {
          amount: ARTISTIC_INGENUITY_INCOMING_HEALING_BONUS,
          attribute: Attribute.IncomingHealingBonus,
          secondsRemaining: ARTISTIC_INGENUITY_BUFF_SECONDS,
        });
      },
    },
  };
};
