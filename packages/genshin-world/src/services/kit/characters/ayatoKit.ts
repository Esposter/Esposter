import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { castMichiyukuHagetsu } from "#src/services/kit/characters/ayato/castMichiyukuHagetsu";
import { MICHIYUKU_HAGETSU_ID, NAMISEN_STATUS_ID } from "#src/services/kit/characters/ayato/constants";
import { countNamisenStacks } from "#src/services/kit/characters/ayato/countNamisenStacks";
import { getNamisenStacksMax } from "#src/services/kit/characters/ayato/getNamisenStacksMax";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { endKitStatus } from "#src/services/kit/effects/endKitStatus";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { takeOne } from "@esposter/shared";

// Soukai Kanka lasts six seconds from the cast, and a second cast restarts it, as gcsim (MIT) ayato/skill.go gives it
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/ayato
const SOUKAI_KANKA_SECONDS = 6;
// Constellation 6's two extra Shunsuiken strikes each deal 450% of his ATK, as gcsim (MIT) ayato/cons.go gives them
const CONSTELLATION_6_HIT_MULTIPLIER = 4.5;
const ASCENSION_1_CAST_STACKS = 2;
const CONSTELLATION_1_DAMAGE_BONUS = 0.4;
const CONSTELLATION_1_HEALTH_SHARE = 0.5;
// Constellation 2, as gcsim (MIT, v2.47.2) ayato/cons.go gives it: his Max HP rises 50% while he holds three
// Namisen stacks
const CONSTELLATION_2_HEALTH_PERCENT = 0.5;
const CONSTELLATION_2_STACKS = 3;
// Constellation 4, as gcsim (MIT, v2.47.2) ayato/burst.go gives it: Suiyuu's cast gives every party member 15% ATK SPD
// For 15 seconds
const CONSTELLATION_4_ATTACK_SPEED_BONUS = 0.15;
const CONSTELLATION_4_SECONDS = 15;
// A stack or a mark a kit holds until the swap ends it, as gcsim's Namisen stacks last while he stays on the field
const HELD_UNTIL_SWAP_SECONDS = Number.POSITIVE_INFINITY;
const CONSTELLATION_6_STATUS_ID = "ayato-constellation-6";

export const AYATO_CHARACTER_ID = 10_000_066;
// Ayato's behaviour: Kamisato Art: Kyouka enters Soukai Kanka, whose three Shunsuiken strikes take the Namisen stacks,
// And Kamisato Art: Suiyuu casts its garden, which follows the body and rains its blades on its ticks. Ascension 1,
// Ascension 4's energy off the field and Constellations 1, 2, 4 and 6 are built. The normal attack DMG bonus of Suiyuu
// Is not, as no kit step reads a normal attack's DMG Bonus from the team's effects
// Kamisato Art: Michiyuku Hagetsu, from Ascension 4, gives Ayato 2 Energy each second he is off the field while his
// Energy is under 40, as gcsim v2.47.2 (MIT) ayato/asc.go gives it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/ayato/asc.go
export const createAyatoKitBehaviour = ({
  kit,
  readHit,
  readHitFields,
  readParameter,
  readParameters,
  readSeconds,
  readSecondsList,
}: KitRecordReader): KitBehaviour => {
  const namisenShare = readParameter("namisenShare");
  const gardenOfPuritySeconds = readParameter("gardenOfPuritySeconds");
  const bloomwaterBladeFirstTickSeconds = readSeconds("bloomwaterBladeFirstTick");
  const bloomwaterBladeIntervalSeconds = readSeconds("bloomwaterBladeInterval");
  const bloomwaterBlade = readHit("bloomwaterBlade");
  // The water illusion explodes as its hit lands
  const illusionSeconds = takeOne(kit.elementalSkill.hits).hitmarkSeconds;
  const shunsuikenSeconds = readSeconds("shunsuikenStrike");
  // The Shunsuiken strikes target as the string's strikes do
  const shunsuikenTargetingArea = takeOne(kit.normalAttacks).targetingArea;
  // The record holds every field of a Shunsuiken strike but its multiplier, which its place in the string picks
  const shunsuiken = readHitFields("shunsuiken", ["talentMultiplier"]);
  const shunsuikenMultipliers = readParameters("shunsuikenMultipliers");
  // Constellation 6's strikes land their hitmarks from the attack's start, so from the strike that sets them off they
  // Land its hitmark sooner
  const constellation6Hits = Array.from(readSecondsList("boundlessOriginHitmarks"), (hitmarkSeconds): KitHit => ({
    ...shunsuiken,
    hitmarkSeconds: hitmarkSeconds - shunsuiken.hitmarkSeconds,
    talentMultiplier: CONSTELLATION_6_HIT_MULTIPLIER,
  }));
  // Each Shunsuiken strike's DMG takes the Namisen stacks as it prices, from the team's effects through the owner the
  // Stance holds, as additiveBaseDamageBonus gets the striker alone. Each enemy it strikes adds a stack, and
  // Constellation 6's extra pair is set off by the first enemy struck while it is armed
  const createShunsuikenHit = (
    talentMultiplier: number,
    combatant: Combatant,
    kitEffectState: KitEffectState,
  ): KitHit => ({
    ...shunsuiken,
    additiveBaseDamageBonus: (striker) =>
      striker.attributes.maxHealth * namisenShare * countNamisenStacks(kitEffectState.effects, striker.characterId),
    onStrike: ({ kitEffectState: effectState }, { body }) => {
      const { characterId } = combatant;
      const stacks = countNamisenStacks(effectState.effects, characterId);
      if (stacks < getNamisenStacksMax(combatant))
        addKitStatus(effectState, characterId, {
          id: NAMISEN_STATUS_ID,
          secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
          stacks: stacks + 1,
        });
      if (!checkIsKitStatusActive(effectState.effects, characterId, CONSTELLATION_6_STATUS_ID)) return;
      endKitStatus(effectState, characterId, CONSTELLATION_6_STATUS_ID);
      castKitSummon(effectState, body, combatant, constellation6Hits, { attackTag: AttackTag.NormalAttack });
    },
    talentMultiplier,
  });
  // Suiyuu's garden follows the body, and on each tick rains a blade from the body's circle
  const castGardenOfPurity = (
    kitEffectState: KitEffectState,
    { facing, height, position }: KitBody,
    combatant: Combatant,
  ): void => {
    const gardenOfPurity = castKitField(kitEffectState, combatant.characterId, position, {
      isFollowing: true,
      nextTickSeconds: bloomwaterBladeFirstTickSeconds,
      onTick: ({ kitEffectState: tickKitEffectState }) => {
        castKitSummon(
          tickKitEffectState,
          { facing, height, position: gardenOfPurity.centre },
          combatant,
          [bloomwaterBlade],
          { attackTag: AttackTag.ElementalBurst },
        );
      },
      secondsRemaining: bloomwaterBladeFirstTickSeconds + gardenOfPuritySeconds,
      tickIntervalSeconds: bloomwaterBladeIntervalSeconds,
    });
  };
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState, party }) => {
        castGardenOfPurity(kitEffectState, body, combatant);
        // Constellation 4: as Suiyuu is cast, every party member gains an ATK SPD bonus for its seconds
        if (combatant.constellationCount >= CONSTELLATION_4)
          buffKitTeam(kitEffectState, party, {
            amount: CONSTELLATION_4_ATTACK_SPEED_BONUS,
            attribute: Attribute.NormalAttackSpeed,
            secondsRemaining: CONSTELLATION_4_SECONDS,
          });
      },
    },
    // Constellation 2: his Max HP rises while he holds three Namisen stacks
    getPassiveBonuses: (combatant, _healthShare, _deployedCombatants, effects) =>
      combatant.constellationCount >= CONSTELLATION_2 &&
      countNamisenStacks(effects, combatant.characterId) >= CONSTELLATION_2_STACKS
        ? [{ amount: CONSTELLATION_2_HEALTH_PERCENT, attribute: Attribute.HealthPercent }]
        : [],
    // Constellation 1 raises each of his normal attacks against an enemy at half its HP or less, Shunsuiken's included
    getStrikeDamageBonus: ({ attackTag, combatant }, enemy) =>
      combatant.constellationCount >= CONSTELLATION_1 &&
      attackTag === AttackTag.NormalAttack &&
      enemy.health / enemy.maxHealth <= CONSTELLATION_1_HEALTH_SHARE
        ? CONSTELLATION_1_DAMAGE_BONUS
        : 0,
    // Leaving the field clears the Namisen stacks as it ends Soukai Kanka, as gcsim's swap does, and from Ascension 4
    // Starts michiyuku Hagetsu's energy, which coming back on the field ends
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (event.kind !== KitEventKind.CharacterSwapped) return;
      if (event.characterId === combatant.characterId)
        for (const effect of kitEffectState.effects)
          if (effect.kind === KitEffectKind.Field && effect.id === MICHIYUKU_HAGETSU_ID) effect.secondsRemaining = 0;
      if (event.previousCharacterId !== combatant.characterId) return;
      const namisen = findKitStatus(kitEffectState.effects, combatant.characterId, NAMISEN_STATUS_ID);
      if (namisen) namisen.secondsRemaining = 0;
      if (combatant.ascension >= ASCENSION_4) castMichiyukuHagetsu(kitEffectState, combatant);
    },
    skill: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        const { characterId } = combatant;
        // Ascension 1 sets the Namisen stacks to two as Kyouka is cast and to the most once its water illusion
        // Explodes, the most being four, or five from Constellation 2. Constellation 1 raises his normal attacks by 40%
        // Against an enemy at half its HP or less, and Constellation 6 arms one extra pair of strikes,
        // As gcsim (MIT) ayato/asc.go and cons.go give them
        if (combatant.ascension >= ASCENSION_1) {
          addKitStatus(kitEffectState, characterId, {
            id: NAMISEN_STATUS_ID,
            secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
            stacks: ASCENSION_1_CAST_STACKS,
          });
          // The water illusion's explosion sets the stacks to the most
          scheduleKitTask(kitEffectState, characterId, illusionSeconds, ({ kitEffectState: effectState }) => {
            addKitStatus(effectState, characterId, {
              id: NAMISEN_STATUS_ID,
              secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
              stacks: getNamisenStacksMax(combatant),
            });
          });
        }
        if (combatant.constellationCount >= CONSTELLATION_6)
          addKitStatus(kitEffectState, characterId, {
            id: CONSTELLATION_6_STATUS_ID,
            secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
          });
        // Soukai Kanka replaces the string with three Shunsuiken strikes, and keeps the kit's charged attack, plunges,
        // Skill and burst: a stance cannot take out the charged attack or the plunges, which gcsim refuses in the skill
        // State, so those stand as the kit's own. The Shunsuiken strikes are Normal Attack DMG, gcsim's AttackTagNormal
        // In ayato/attack.go's SoukaiKanka
        enterKitStance(
          kitEffectState,
          combatant,
          {
            chargedAttack: kit.chargedAttack,
            chargedAttackStamina: kit.chargedAttackStamina,
            elementalBurst: kit.elementalBurst,
            elementalSkill: kit.elementalSkill,
            normalAttacks: shunsuikenMultipliers.map((talentMultiplier) => ({
              hits: [createShunsuikenHit(talentMultiplier, combatant, kitEffectState)],
              seconds: shunsuikenSeconds,
              targetingArea: shunsuikenTargetingArea,
            })),
          },
          SOUKAI_KANKA_SECONDS,
          { isEndedOnSwap: true },
        );
      },
    },
  };
};
