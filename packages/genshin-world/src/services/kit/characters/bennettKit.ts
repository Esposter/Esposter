import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { checkIsFearnaughtActive } from "#src/services/kit/characters/bennett/checkIsFearnaughtActive";
import { getPassiveBonuses } from "#src/services/kit/characters/bennett/getPassiveBonuses";
import { getSkillCooldownMultiplier } from "#src/services/kit/characters/bennett/getSkillCooldownMultiplier";
import { MELEE_WEAPON_TYPES } from "#src/services/kit/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getPartyMember } from "#src/services/party/getPartyMember";

// Measured: gcsim v2.47.2 (MIT) bennett/burst.go, the field's ticks every second to its end, its circle of radius 6,
// And its heal below 70% and its ATK bonus above it, of the character's HP
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/bennett/burst.go
export const BENNETT_FIELD_TICK_INTERVAL_SECONDS = 1;
export const BENNETT_FIELD_RADIUS = 6;
const BENNETT_FIELD_HP_THRESHOLD = 0.7;
// Grand Expectation at constellation 1 lifts the ATK bonus's HP threshold to any HP above zero, and adds 20% of
// Bennett's base ATK to it. Measured: gcsim v2.47.2 (MIT) bennett/burst.go, the `pc += 0.2` and the threshold of 0 at
// Cons 1 https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/bennett/burst.go
const GRAND_EXPECTATION_CONSTELLATION = 1;
const GRAND_EXPECTATION_BASE_ATTACK_SHARE = 0.2;
// Fire Ventures With Me at constellation 6 gives the character on the field a 15% Pyro DMG Bonus, whatever it wields,
// And Pyro on its weapon if it wields a sword, claymore or polearm. Measured: gcsim v2.47.2 (MIT) bennett/burst.go, the
// PyroP of 0.15 outside the weapon switch and the infusion within it. The wiki's note gives the same wielders
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/bennett/burst.go
// https://genshin-impact.fandom.com/wiki/Fire_Ventures_With_Me
const FIRE_VENTURES_WITH_ME_CONSTELLATION = 6;
const FIRE_VENTURES_PYRO_DAMAGE_BONUS = 0.15;

export const BENNETT_CHARACTER_ID = 10_000_032;
// Bennett's behaviour: Fantastic Voyage casts its field where he stands, from its start to the table's seconds past its
// First tick. Each tick, from the second, heals the character on it under 70% of its HP by the table's flat HP and
// Share of Bennett's Max HP, and gives one above 70% the table's share of Bennett's base ATK, which Grand Expectation
// Lifts to any HP above zero and adds 20% to. From Fire Ventures With Me, that bonus also gives the character on the
// Field a 15% Pyro DMG Bonus, and Pyro on its weapon if it wields a sword, claymore or polearm. Under his own field at
// Ascension 4, the Level 2 hold plays without the launch, and Passion Overload's cooldown is cut from Ascension 1 and
// Halved there Constellation 4 is not built: its extra attack is one Passion Overload's Level 1 hold adds, and the
// Record holds no variant of that hold for it. The hook that adds a hit, getNormalAttackExtraHit, runs only for a kit's
// Normal attacks, so no hook reaches the hold
export const createBennettKitBehaviour = ({ readParameter, readSeconds }: KitRecordReader): KitBehaviour => {
  const fieldFlatHeal = readParameter("fantasticVoyageFlatHeal");
  const fieldMaxHealthHealShare = readParameter("fantasticVoyageMaxHealthHealShare");
  const fieldBaseAttackShare = readParameter("fantasticVoyageBaseAttackShare");
  const fieldSeconds = readParameter("fantasticVoyageFieldSeconds");
  const fieldStartSeconds = readSeconds("fantasticVoyageFieldStart");
  const fieldFirstTickSeconds = readSeconds("fantasticVoyageFieldFirstTick");
  const fieldBuffSeconds = readSeconds("fantasticVoyageFieldBuff");
  // The field's tick, written for the character who cast it
  const createFieldTick =
    (owner: Combatant) =>
    (context: KitContext, tickIndex: number): void => {
      const { activeCombatant, characterIdCombatantMap, kitEffectState, party } = context;
      const { characterId, weaponType } = activeCombatant;
      const { healthShare } = getPartyMember(party, characterId);
      if (tickIndex > 0 && healthShare < BENNETT_FIELD_HP_THRESHOLD)
        changeKitMemberHealth(
          context,
          owner,
          characterId,
          fieldFlatHeal +
            fieldMaxHealthHealShare * getKitMaxHealth(owner, kitEffectState.effects, party, characterIdCombatantMap),
        );
      const hasGrandExpectation = owner.constellationCount >= GRAND_EXPECTATION_CONSTELLATION;
      if (healthShare <= (hasGrandExpectation ? 0 : BENNETT_FIELD_HP_THRESHOLD)) return;
      buffKitMember(kitEffectState, characterId, {
        amount:
          (fieldBaseAttackShare + (hasGrandExpectation ? GRAND_EXPECTATION_BASE_ATTACK_SHARE : 0)) *
          owner.attributes.attributeTotalMap[Attribute.BaseAttack],
        attribute: Attribute.Attack,
        secondsRemaining: fieldBuffSeconds,
      });
      if (owner.constellationCount < FIRE_VENTURES_WITH_ME_CONSTELLATION) return;
      buffKitMember(kitEffectState, characterId, {
        amount: FIRE_VENTURES_PYRO_DAMAGE_BONUS,
        attribute: Attribute.PyroDamageBonus,
        secondsRemaining: fieldBuffSeconds,
      });
      if (weaponType !== undefined && MELEE_WEAPON_TYPES.has(weaponType))
        addKitEffect(kitEffectState, {
          characterId,
          element: Element.Pyro,
          kind: KitEffectKind.Infusion,
          secondsRemaining: fieldBuffSeconds,
        });
    };
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        castKitField(kitEffectState, combatant.characterId, body.position, {
          nextTickSeconds: fieldFirstTickSeconds,
          onTick: createFieldTick(combatant),
          radius: BENNETT_FIELD_RADIUS,
          secondsRemaining: fieldSeconds + fieldStartSeconds,
          tickIntervalSeconds: BENNETT_FIELD_TICK_INTERVAL_SECONDS,
        });
      },
    },
    getPassiveBonuses,
    getSkillCooldownMultiplier,
    skillHolds: [{}, { variant: { checkIsActive: checkIsFearnaughtActive } }],
  };
};
