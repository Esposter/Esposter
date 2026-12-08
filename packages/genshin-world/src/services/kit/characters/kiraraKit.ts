import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import { buffTeamElementalDamage } from "#src/services/kit/characters/kirara/buffTeamElementalDamage";
import { ASCENSION_4, CONSTELLATION_1 } from "#src/services/kit/constants";
import { castKitShieldInfusion } from "#src/services/kit/effects/castKitShieldInfusion";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { takeOne } from "@esposter/shared";

// Measured: gcsim v2.47.2 (MIT) kirara/skill.go, Tail-Flicking Flying Kick's shield lasting 12 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kirara/skill.go
const SHIELD_SECONDS = 12;
const SELF_INFUSION_SECONDS = 0.1;
// Measured: gcsim v2.47.2 (MIT) kirara/burst.go, Secret Art: Surprise Dispatch's six Cat Grass Cardamoms, the ones not
// Detonated exploding one after another from their expiry
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kirara/burst.go
const CARDAMOM_COUNT = 6;
const PUPILLARY_VARIANCE_SKILL_DAMAGE_BONUS = 0.004;
const PUPILLARY_VARIANCE_BURST_DAMAGE_BONUS = 0.003;
const PUPILLARY_VARIANCE_HEALTH_UNIT = 1000;
// Constellation 1, as gcsim (MIT) kirara/burst.go gives it: every 8,000 Max HP adds a Cat Grass Cardamom to the
// Burst's, up to four extra
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kirara/burst.go
const CONSTELLATION_1_CARDAMOM_HEALTH_UNIT = 8000;
const CONSTELLATION_1_MAXIMUM_EXTRA_CARDAMOMS = 4;

export const KIRARA_CHARACTER_ID = 10_000_061;
// Kirara's behaviour: Tail-Flicking Flying Kick, its press and each hold, cast her shield and the 0.1 second Dendro
// Self-infusion as they start, and Secret Art: Surprise Dispatch sets its Cat Grass Cardamoms, the detonated ones first
// And the rest at expiry. From Ascension 4 her skill's and burst's hits gain DMG by her Max HP. Her Ascension 1
// Passive, reinforced Packaging and her other passives are not built
// Constellation 1's extra Cat Grass Cardamoms, one per 8,000 of her Max HP, are built on the burst
// Constellation 2 needs the Critical Transport Shields her crashes give members, which the kit does not build
// Constellation 4 needs the shield-protected members' hits and the energy or shield they give, not built
// The constellation that gives the team its elemental DMG Bonus buff
export const createKiraraKitBehaviour = ({
  kit,
  readHits,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const shieldMaxHealthShare = readParameter("shieldMaxHealthShare");
  const shieldFlatHealth = readParameter("shieldFlatHealth");
  const shieldMaximumMaxHealthShare = readParameter("shieldMaximumMaxHealthShare");
  const shieldMaximumFlatHealth = readParameter("shieldMaximumFlatHealth");
  const detonatedCardamoms = readHits("detonatedCardamoms");
  const cardamomExpiryOffsetSeconds = readSeconds("cardamomExpiryOffset");
  const cardamomIntervalSeconds = readSeconds("cardamomInterval");
  const cardamomSeconds = readParameter("cardamomSeconds");
  // The Cardamoms not detonated, each a Cardamom's hit exploding in turn from their expiry
  const createExpiredCardamoms = (cardamomCount: number) =>
    Array.from({ length: cardamomCount - detonatedCardamoms.length }, (_mine, index) => ({
      ...takeOne(detonatedCardamoms),
      hitmarkSeconds: cardamomExpiryOffsetSeconds + cardamomSeconds + index * cardamomIntervalSeconds,
    }));
  // The shield is a share of her Max HP and a flat amount, capped at its maximum's share and flat amount, as gcsim caps
  // It
  const skillStart: KitActionBehaviour = {
    onStart: (context) => {
      const { activeCombatant: combatant, kitEffectState, party } = context;
      castKitShieldInfusion(context, combatant, {
        element: Element.Dendro,
        getShieldHealth: (maxHealth) =>
          Math.min(
            shieldMaxHealthShare * maxHealth + shieldFlatHealth,
            shieldMaximumMaxHealthShare * maxHealth + shieldMaximumFlatHealth,
          ),
        infusionSeconds: SELF_INFUSION_SECONDS,
        shieldSeconds: SHIELD_SECONDS,
      });
      buffTeamElementalDamage(kitEffectState, party, combatant);
    },
  };
  return {
    // The Cardamoms are a summon cast at her body
    burst: {
      onStart: ({ activeCombatant: combatant, body, characterIdCombatantMap, kitEffectState, party }) => {
        const extraCardamoms =
          combatant.constellationCount < CONSTELLATION_1
            ? 0
            : Math.min(
                Math.floor(
                  getKitMaxHealth(combatant, kitEffectState.effects, party, characterIdCombatantMap) /
                    CONSTELLATION_1_CARDAMOM_HEALTH_UNIT,
                ),
                CONSTELLATION_1_MAXIMUM_EXTRA_CARDAMOMS,
              );
        castKitSummon(
          kitEffectState,
          body,
          combatant,
          [...detonatedCardamoms, ...createExpiredCardamoms(CARDAMOM_COUNT + extraCardamoms)],
          { attackTag: AttackTag.ElementalBurst },
        );
        buffTeamElementalDamage(kitEffectState, party, combatant);
      },
    },
    getStrikeDamageBonus: ({ attackTag, combatant }) => {
      // Pupillary Variance, Kirara's Ascension 4 passive: every 1,000 of her Max HP adds 0.4%
      // DMG to her skill's hits and 0.3% to her burst's, as gcsim v2.47.2 (MIT) kirara/asc.go gives it
      // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kirara/asc.go
      if (combatant.ascension < ASCENSION_4) return 0;
      const healthUnits = combatant.attributes.maxHealth / PUPILLARY_VARIANCE_HEALTH_UNIT;
      if (attackTag === AttackTag.ElementalSkill) return healthUnits * PUPILLARY_VARIANCE_SKILL_DAMAGE_BONUS;
      if (attackTag === AttackTag.ElementalBurst) return healthUnits * PUPILLARY_VARIANCE_BURST_DAMAGE_BONUS;
      return 0;
    },
    skill: skillStart,
    skillHolds: kit.elementalSkillHolds?.map(() => skillStart),
  };
};
