import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { AuraType } from "#src/models/combat/AuraType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { ASCENSION_4, CONSTELLATION_2, CONSTELLATION_4 } from "#src/services/kit/constants";
import { addPassiveStack } from "#src/services/kit/effects/addPassiveStack";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { countDeployedElements } from "#src/services/party/countDeployedElements";

export const LYNEY_CHARACTER_ID = 10_000_084;

const CONSTELLATION_4_STATUS_ID = "lyney-c4-pyro-resistance";
// Constellation 2, Loquacious Cajoling: while he is on the field, Crisp Focus gains a stack every 2 seconds, each
// Raising his CRIT DMG by 20%, up to 3, as the table's paramList 0.2, 2 and 3 give. A stack holds for longer than its
// Interval, so a gain never finds the stacks run out, and a swap off the field clears them
const CRISP_FOCUS_ID = "lyney-crisp-focus";
const CRISP_FOCUS_CRIT_DAMAGE_PER_STACK = 0.2;
const CRISP_FOCUS_STACK_SECONDS = 2;
const CRISP_FOCUS_MAXIMUM_STACKS = 3;
const CRISP_FOCUS_HOLD_SECONDS = 4;
// Whether an effect is one of a character's Crisp Focus stacks or a buff a stack gives
const checkIsCrispFocus = (effect: KitEffect, characterId: number): boolean => {
  if (effect.kind === KitEffectKind.Buff) return effect.characterId === characterId && effect.source === CRISP_FOCUS_ID;
  return effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === CRISP_FOCUS_ID;
};
// The DMG bonus Ascension 4 adds to a strike of his that lands on an enemy affected by Pyro, a Burning enemy included,
// As gcsim v2.47.2 (MIT) lyney/asc.go gives it: the record's base, and its per-other-Pyro amount up to its cap
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/lyney/asc.go
const getAscension4DamageBonus = (
  combatant: Combatant,
  enemy: Enemy,
  {
    damageBonus,
    damageBonusCap,
    damageBonusPerOtherPyro,
  }: { damageBonus: number; damageBonusCap: number; damageBonusPerOtherPyro: number },
): number => {
  if (combatant.ascension < ASCENSION_4) return 0;
  const { auraTypeAuraMap } = enemy.elementalState;
  if (!auraTypeAuraMap.has(AuraType.Pyro) && !auraTypeAuraMap.has(AuraType.Burning)) return 0;
  const otherPyroCount = Math.max(countDeployedElements(combatant.deployedElements, [Element.Pyro]) - 1, 0);
  return Math.min(damageBonus + otherPyroCount * damageBonusPerOtherPyro, damageBonusCap);
};
// Lyney's behaviour: the Prop Arrow, the charged attack a full hold takes, and Wondrous Trick: Miracle Parade each cast
// A Grin-Malkin Hat as they start, a summon where he stands whose Pyrotechnic Strike lands on its own clock as the hat
// Expires. The tap-released Physical aimed shot and the Pyro shot at a partial hold, Bewildering Lights' Prop Surplus
// Bonus, its heal and the hats it explodes, Miracle Parade's ticks, and his Ascension 1 passive and Constellations 1
// And 6 are not built. Constellation 1 needs Prop Surplus stacks, which the kit does not build, and the hat Prop Arrows
// Add to them.
// Constellation 6 needs the Reprised Pyrotechnic Strike's own hitmark, which the kit does not read
// Constellation 2's Crisp Focus is built on the field's own stack timer
export const createLyneyKitBehaviour = ({
  readHitFields,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const pyrotechnicStrikeFields = readHitFields("pyrotechnicStrike", ["hitmarkSeconds"]);
  const ascension4DamageBonus = {
    damageBonus: readParameter("ascension4DamageBonus"),
    damageBonusCap: readParameter("ascension4DamageBonusCap"),
    damageBonusPerOtherPyro: readParameter("ascension4DamageBonusPerOtherPyro"),
  };
  // The Pyro RES the Prop Arrow's strike cuts from the enemy it hits, from Constellation 4, for its seconds
  const pyroResistanceReduction: EnemyStatus = {
    damageTakenBonus: 0,
    id: CONSTELLATION_4_STATUS_ID,
    resistanceReduction: { [Element.Pyro]: readParameter("constellation4PyroResistanceReduction") },
    secondsRemaining: readSeconds("constellation4Duration"),
  };
  const propArrowPyrotechnicStrike: KitHit = {
    ...pyrotechnicStrikeFields,
    enemyStatus: (combatant) => (combatant.constellationCount >= CONSTELLATION_4 ? pyroResistanceReduction : undefined),
    hitmarkSeconds: readSeconds("propArrowPyrotechnicStrikeHitmark"),
  };
  const miracleParadePyrotechnicStrike: KitHit = {
    ...pyrotechnicStrikeFields,
    hitmarkSeconds: readSeconds("miracleParadePyrotechnicStrikeHitmark"),
  };
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        castKitSummon(kitEffectState, body, combatant, [miracleParadePyrotechnicStrike], {
          attackTag: AttackTag.ChargedAttack,
        });
      },
    },
    chargedAttack: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        castKitSummon(kitEffectState, body, combatant, [propArrowPyrotechnicStrike], {
          attackTag: AttackTag.ChargedAttack,
        });
      },
    },
    getStrikeDamageBonus: ({ combatant }, enemy) => getAscension4DamageBonus(combatant, enemy, ascension4DamageBonus),
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (event.kind !== KitEventKind.CharacterSwapped || event.previousCharacterId !== combatant.characterId) return;
      removeKitEffects(kitEffectState, (effect) => checkIsCrispFocus(effect, combatant.characterId));
    },
    onStep: ({ activeCombatant, kitEffectState }, combatant) => {
      if (combatant.constellationCount < CONSTELLATION_2 || activeCombatant.characterId !== combatant.characterId)
        return;
      addPassiveStack(kitEffectState, combatant.characterId, {
        cooldownSeconds: CRISP_FOCUS_STACK_SECONDS,
        id: CRISP_FOCUS_ID,
        maximumStacks: CRISP_FOCUS_MAXIMUM_STACKS,
        perStackBonuses: [{ amount: CRISP_FOCUS_CRIT_DAMAGE_PER_STACK, attribute: Attribute.CriticalDamage }],
        seconds: CRISP_FOCUS_HOLD_SECONDS,
      });
    },
  };
};
