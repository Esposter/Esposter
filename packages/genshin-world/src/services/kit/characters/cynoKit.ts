import type { Reaction } from "#src/models/combat/Reaction";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitField } from "#src/models/kit/KitField";
import type { KitHitBehaviour } from "#src/models/kit/KitHitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  ELECTRO_REACTION_TYPES,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { takeOne } from "@esposter/shared";

// Sacred Rite: Wolf's Swiftness, as gcsim (MIT) cyno/burst.go and cyno/skill.go give it: each Mortuary Rite extends it
// By the table's seconds, up to two times. From Ascension 4, Pactsworn's normal attacks and the Duststalker Bolts take
// 150% and 250% of his Elemental Mastery as flat DMG
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/cyno
const BURST_EXTENSIONS_MAX = 2;
const BURST_EXTENSIONS_STATUS_ID = "cyno-burst-extensions";
const BURST_BUFF_SOURCE = "cyno-burst";
const ELEMENTAL_MASTERY_SHARE_ASCENSION_4_NORMAL_ATTACK = 1.5;
const ELEMENTAL_MASTERY_SHARE_ASCENSION_4_BOLT = 2.5;
// Judication, as gcsim (MIT) cyno/asc.go gives it: once Pactsworn Pathclearer has run a while, Endseer recurs while the
// Burst holds. A Mortuary Rite under Endseer fires three Duststalker Bolts, and its press sets the 35% on the hit it
// Lands as gcsim's a1Buff does, for one second
const JUDICATION_FIELD_ID = "cyno-judication";
const ENDSEER_STATUS_ID = "cyno-endseer";
// The 35% DMG Judication gives Mortuary Rite's own hit, as gcsim (MIT) cyno/asc.go's a1Buff gives it: a press under
// Endseer sets its status, which the hit that press lands reads. Gcsim's comment there names Secret Rite, but its code
// Gates the buff on skill B, Mortuary Rite, which the kit follows
const JUDICATION_DAMAGE_BONUS = 0.35;
const JUDICATION_DAMAGE_SECONDS = 1;
const JUDICATION_DAMAGE_STATUS_ID = "cyno-judication-damage";
const CONSTELLATION_2_STATUS_ID = "cyno-c2";
const CONSTELLATION_2_ICD_STATUS_ID = "cyno-c2-icd";
const CONSTELLATION_2_SECONDS = 4;
const CONSTELLATION_2_ICD_SECONDS = 0.1;
const CONSTELLATION_2_STACKS_MAX = 5;
const CONSTELLATION_2_ELECTRO_DAMAGE_BONUS_PER_STACK = 0.1;
const CONSTELLATION_4_STATUS_ID = "cyno-c4";
const CONSTELLATION_4_STACKS_MAX = 5;
const CONSTELLATION_4_ENERGY = 3;
const CONSTELLATION_6_STATUS_ID = "cyno-c6";
const CONSTELLATION_6_ICD_STATUS_ID = "cyno-c6-icd";
const CONSTELLATION_6_SECONDS = 8;
const CONSTELLATION_6_ICD_SECONDS = 0.4;
const CONSTELLATION_6_STACKS_PER_TRIGGER = 4;
const CONSTELLATION_6_STACKS_MAX = 8;
// A share of his Elemental Mastery taken as flat DMG from Ascension 4
const createElementalMasteryShareBonus =
  (share: number) =>
  (combatant: Combatant): number =>
    combatant.ascension >= ASCENSION_4 ? elementalMasteryMultiplier(combatant, share) : 0;
// Pactsworn's normal attacks take 150% of his Elemental Mastery as flat DMG from Ascension 4
const getPactswornNormalAttackBonus = createElementalMasteryShareBonus(
  ELEMENTAL_MASTERY_SHARE_ASCENSION_4_NORMAL_ATTACK,
);
// A Duststalker Bolt takes 250% of his Elemental Mastery as flat DMG from Ascension 4
const getDuststalkerBoltBonus = createElementalMasteryShareBonus(ELEMENTAL_MASTERY_SHARE_ASCENSION_4_BOLT);
// Day of the Jackal's stacks are set to four at the burst and raised by four at each Judication, to eight at most
const addDayOfTheJackal = (kitEffectState: KitEffectState, characterId: number, stacks: number): void => {
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_6_STATUS_ID,
    secondsRemaining: CONSTELLATION_6_SECONDS,
    stacks,
  });
};
// The Judication field a character holds
const findJudicationField = (effects: readonly KitEffect[], characterId: number): KitField | undefined =>
  effects.find(
    (effect): effect is KitField =>
      effect.kind === KitEffectKind.Field && effect.characterId === characterId && effect.id === JUDICATION_FIELD_ID,
  );
const checkIsC4Reaction = ({ element, reactionType }: Reaction): boolean =>
  ELECTRO_REACTION_TYPES.has(reactionType) || (reactionType === ReactionType.Swirl && element === Element.Electro);

export const CYNO_CHARACTER_ID = 10_000_071;
const WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_BONUS = 0.2;
const WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_SECONDS = 10;
const WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_STATUS_ID = "cyno-wolf-swiftness-attack-speed";
// Cyno's behaviour: each normal attack's strike stacks Constellation 2's Electro DMG and, in Pactsworn, spends
// Constellation 6's Day of the Jackal on a Duststalker Bolt. Sacred Rite: Wolf's Swiftness sets Pactsworn Pathclearer
// On him as a stance for the burst's seconds, its strikes taking Ascension 4's share of his Elemental Mastery and its
// Skill Mortuary Rite, which extends the stance and, under Endseer, fires Duststalker Bolts; the burst adds its
// Elemental Mastery, and from Ascension 1 casts Judication, a field giving Endseer. Leaving the field ends the
// Elemental Mastery and Judication. Mortuary Rite's cooldown is priced as the factor of Secret Rite's while the stance
// Holds, and Constellation 4's reactions in the stance restore the other members' energy. Constellation 1's attack
// Speed, and its refresh on each Judication, are built. The plunges of Pactsworn Pathclearer are not, as the kit has no
// Hook for them
export const createCynoKitBehaviour = ({
  kit,
  readHit,
  readHits,
  readParameter,
  readSeconds,
  readStance,
}: KitRecordReader): KitBehaviour => {
  const extensionSeconds = readParameter("extensionSeconds");
  const burstSeconds = readParameter("burstSeconds") + readSeconds("burstDurationCast");
  const burstElementalMastery = readParameter("pactswornPathclearerElementalMastery");
  const mortuaryRiteCooldownMultiplier = readParameter("mortuaryRiteCooldownSeconds") / kit.skillCooldownSeconds;
  const judicationFirstSeconds = readSeconds("judicationFirst");
  const judicationIntervalSeconds = readSeconds("judicationInterval");
  const endseerSeconds = readSeconds("endseer");
  const duststalkerBoltBehaviour = { additiveBaseDamageBonus: getDuststalkerBoltBonus };
  const duststalkerBolt = readHit("duststalkerBolt", duststalkerBoltBehaviour);
  const mortuaryRiteDuststalkerBolts = readHits("mortuaryRiteDuststalkerBolts", duststalkerBoltBehaviour);
  // Constellation 2's Electro DMG bonus and Constellation 6's bolts are struck by each normal attack that hits an
  // Enemy, the Constellation 2 stacks rising once every 0.1 seconds and Constellation 6's bolt once every 0.4, both
  // Only in Pactsworn
  const onNormalAttackStrike = ({ kitEffectState }: KitContext, { body, combatant }: KitStrike): void => {
    const { characterId, constellationCount } = combatant;
    // As gcsim (MIT) cyno/cons.go gives them, Constellation 2 raises his Electro DMG 10% for four seconds per normal
    // Attack that hits, up to five stacks, once every 0.1 seconds. Constellation 4 restores 3 energy to each other
    // Member for up to five reactions a burst. Constellation 6 gives four stacks of Day of the Jackal, up to eight,
    // Which last eight seconds, and each normal attack consumes one to fire a Duststalker Bolt, once every 0.4 seconds
    if (
      constellationCount >= CONSTELLATION_2 &&
      startKitCooldown(kitEffectState, characterId, CONSTELLATION_2_ICD_STATUS_ID, CONSTELLATION_2_ICD_SECONDS)
    ) {
      const stacks = Math.min(
        CONSTELLATION_2_STACKS_MAX,
        (findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_2_STATUS_ID)?.stacks ?? 0) + 1,
      );
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_2_STATUS_ID,
        secondsRemaining: CONSTELLATION_2_SECONDS,
        stacks,
      });
      buffKitMember(kitEffectState, characterId, {
        amount: CONSTELLATION_2_ELECTRO_DAMAGE_BONUS_PER_STACK * stacks,
        attribute: Attribute.ElectroDamageBonus,
        secondsRemaining: CONSTELLATION_2_SECONDS,
        source: CONSTELLATION_2_STATUS_ID,
      });
    }
    if (constellationCount >= CONSTELLATION_6 && findKitStance(kitEffectState.effects, characterId)) {
      const day = findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_6_STATUS_ID);
      if (
        day &&
        (day.stacks ?? 0) > 0 &&
        startKitCooldown(kitEffectState, characterId, CONSTELLATION_6_ICD_STATUS_ID, CONSTELLATION_6_ICD_SECONDS)
      ) {
        day.stacks = (day.stacks ?? 0) - 1;
        castKitSummon(kitEffectState, body, combatant, [duststalkerBolt], { attackTag: AttackTag.ElementalSkill });
      }
    }
  };
  const invokerStrikeHit: KitHitBehaviour = { onStrike: onNormalAttackStrike };
  const pactswornStrikeHit: KitHitBehaviour = {
    additiveBaseDamageBonus: getPactswornNormalAttackBonus,
    onStrike: onNormalAttackStrike,
  };
  // Judication is a field round the body, which the burst's stance lets run for its seconds, each tick giving Endseer
  // While the stance holds
  const castJudication = (kitEffectState: KitEffectState, { position }: KitBody, characterId: number): void => {
    castKitField(kitEffectState, characterId, position, {
      id: JUDICATION_FIELD_ID,
      nextTickSeconds: judicationFirstSeconds,
      onTick: ({ kitEffectState: tickKitEffectState }) => {
        if (!findKitStance(tickKitEffectState.effects, characterId)) return;
        addKitStatus(tickKitEffectState, characterId, { id: ENDSEER_STATUS_ID, secondsRemaining: endseerSeconds });
      },
      secondsRemaining: burstSeconds,
      tickIntervalSeconds: judicationIntervalSeconds,
    });
  };
  // The Pactsworn Pathclearer strikes stay Normal Attack DMG though they deal Electro, gcsim's AttackTagNormal in
  // "cyno/attack.go"'s attackB, beside AttackTagExtra in cyno/charge.go's chargeB and AttackTagElementalArt in
  // "cyno/skill.go"'s skillB. Mortuary Rite's cooldown is priced as the factor of Secret Rite's while Pactsworn
  // Pathclearer holds, which is the press that the stance's skill plays; the skill's cooldown the press then sets is
  // The one left after the stance
  const pactswornPathclearer = readStance("pactswornPathclearer", {
    normalAttacks: [
      { hits: [pactswornStrikeHit] },
      { hits: [pactswornStrikeHit] },
      { hits: [pactswornStrikeHit] },
      { hits: [pactswornStrikeHit, pactswornStrikeHit] },
      { hits: [pactswornStrikeHit] },
    ],
    skill: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        const { characterId } = combatant;
        const stance = findKitStance(kitEffectState.effects, characterId);
        if (!stance) return;
        const extensions = findKitStatus(kitEffectState.effects, characterId, BURST_EXTENSIONS_STATUS_ID)?.stacks ?? 0;
        if (extensions < BURST_EXTENSIONS_MAX) {
          stance.secondsRemaining += extensionSeconds;
          const judication = findJudicationField(kitEffectState.effects, characterId);
          if (judication) judication.secondsRemaining += extensionSeconds;
          addKitStatus(kitEffectState, characterId, {
            id: BURST_EXTENSIONS_STATUS_ID,
            secondsRemaining: stance.secondsRemaining,
            stacks: extensions + 1,
          });
        }
        if (!checkHasKitStatus(kitEffectState.effects, characterId, ENDSEER_STATUS_ID)) return;
        // Constellation 1's attack speed restores its seconds on each Judication, while the status it set stands
        const normalAttackSpeedStatus = findKitStatus(
          kitEffectState.effects,
          characterId,
          WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_STATUS_ID,
        );
        if (normalAttackSpeedStatus)
          normalAttackSpeedStatus.secondsRemaining = WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_SECONDS;
        addKitStatus(kitEffectState, characterId, {
          id: JUDICATION_DAMAGE_STATUS_ID,
          secondsRemaining: JUDICATION_DAMAGE_SECONDS,
        });
        if (combatant.constellationCount >= CONSTELLATION_6)
          addDayOfTheJackal(
            kitEffectState,
            characterId,
            Math.min(
              CONSTELLATION_6_STACKS_MAX,
              (findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_6_STATUS_ID)?.stacks ?? 0) +
                CONSTELLATION_6_STACKS_PER_TRIGGER,
            ),
          );
        castKitSummon(kitEffectState, body, combatant, mortuaryRiteDuststalkerBolts, {
          attackTag: AttackTag.ElementalSkill,
        });
      },
    },
  });

  const mortuaryRiteHit = takeOne(pactswornPathclearer.elementalSkill.hits);
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        const { ascension, characterId, constellationCount } = combatant;
        enterKitStance(kitEffectState, combatant, pactswornPathclearer, burstSeconds, { isEndedOnSwap: true });
        // Constellation 1, Ordinance: Unceasing Vigil: for 10 seconds after Sacred Rite: Wolf's Swiftness, his normal
        // Attack speed rises by 20%, as the wiki's constellation page gives it, and each Judication under Endseer
        // Restores those 10 seconds
        if (constellationCount >= CONSTELLATION_1)
          addKitStatus(kitEffectState, characterId, {
            id: WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_STATUS_ID,
            secondsRemaining: WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_SECONDS,
          });
        buffKitMember(kitEffectState, characterId, {
          amount: burstElementalMastery,
          attribute: Attribute.ElementalMastery,
          secondsRemaining: burstSeconds,
          source: BURST_BUFF_SOURCE,
        });
        addKitStatus(kitEffectState, characterId, {
          id: BURST_EXTENSIONS_STATUS_ID,
          secondsRemaining: burstSeconds,
          stacks: 0,
        });
        if (constellationCount >= CONSTELLATION_4)
          addKitStatus(kitEffectState, characterId, {
            id: CONSTELLATION_4_STATUS_ID,
            secondsRemaining: burstSeconds,
            stacks: 0,
          });
        if (constellationCount >= CONSTELLATION_6)
          addDayOfTheJackal(kitEffectState, characterId, CONSTELLATION_6_STACKS_PER_TRIGGER);
        if (ascension >= ASCENSION_1) castJudication(kitEffectState, body, characterId);
      },
    },
    getNormalAttackSpeedBonus: ({ activeCombatant, kitEffectState }) =>
      checkHasKitStatus(
        kitEffectState.effects,
        activeCombatant.characterId,
        WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_STATUS_ID,
      )
        ? WOLF_SWIFTNESS_NORMAL_ATTACK_SPEED_BONUS
        : 0,
    getSkillCooldownMultiplier: ({ activeCombatant: combatant, kitEffectState }) =>
      findKitStance(kitEffectState.effects, combatant.characterId) ? mortuaryRiteCooldownMultiplier : 1,
    // Judication's 35% on the hit Mortuary Rite lands, while the status its press sets under Endseer holds
    getStrikeDamageBonus: ({ combatant, hit }, _enemy, _party, effects) =>
      hit === mortuaryRiteHit && checkHasKitStatus(effects, combatant.characterId, JUDICATION_DAMAGE_STATUS_ID)
        ? JUDICATION_DAMAGE_BONUS
        : 0,
    normalAttacks: [
      { hits: [invokerStrikeHit] },
      { hits: [invokerStrikeHit] },
      { hits: [invokerStrikeHit, invokerStrikeHit] },
      { hits: [invokerStrikeHit] },
    ],
    // Leaving the field ends Pactsworn Pathclearer's Elemental Mastery and Judication with it, as gcsim's exit deletes
    // The burst
    onKitEvent: (event, { characterIdCombatantMap, kitEffectState, party }, combatant) => {
      const { characterId } = combatant;
      if (event.kind === KitEventKind.CharacterSwapped) {
        if (event.previousCharacterId !== characterId) return;
        const buff = kitEffectState.effects.find(
          (effect) =>
            effect.kind === KitEffectKind.Buff &&
            effect.characterId === characterId &&
            effect.source === BURST_BUFF_SOURCE,
        );
        if (buff?.kind === KitEffectKind.Buff) buff.secondsRemaining = 0;
        const judication = findJudicationField(kitEffectState.effects, characterId);
        if (judication) judication.secondsRemaining = 0;
        return;
      }
      if (event.kind !== KitEventKind.ReactionTriggered) return;
      // Constellation 4's energy: a reaction a normal attack or any Pactsworn hit of Cyno's sets off restores 3 energy
      // To each other member of the deployed team, up to five times a burst
      const counter = findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_4_STATUS_ID);
      if (
        combatant.constellationCount < CONSTELLATION_4 ||
        event.striker.characterId !== characterId ||
        !counter ||
        (counter.stacks ?? 0) >= CONSTELLATION_4_STACKS_MAX ||
        !findKitStance(kitEffectState.effects, characterId) ||
        !event.reactions.some((reaction) => checkIsC4Reaction(reaction))
      )
        return;
      counter.stacks = (counter.stacks ?? 0) + 1;
      for (const memberId of getDeployedCharacterIds(party)) {
        if (memberId === characterId) continue;
        const member = characterIdCombatantMap.get(memberId);
        if (member) gainPartyMemberEnergy(party, member, CONSTELLATION_4_ENERGY);
      }
    },
  };
};
