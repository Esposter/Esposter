import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { MoonsignLevel } from "#src/models/combat/MoonsignLevel";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  LIGHTKEEPERS_OATH_CRIT_DAMAGE,
  LIGHTKEEPERS_OATH_CRIT_RATE,
  LIGHTKEEPERS_OATH_ELEMENTAL_MASTERY,
  LIGHTKEEPERS_OATH_STATUS_ID,
} from "#src/services/kit/characters/illuga/constants";
import { createAedonHit } from "#src/services/kit/characters/illuga/createAedonHit";
import { giveLightkeepersOath } from "#src/services/kit/characters/illuga/giveLightkeepersOath";
import { checkIsOwnReactionTriggered } from "#src/services/kit/checkIsOwnReactionTriggered";
import {
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  HAUNTED_NIGHT_STATUS_ID,
  NIGHTINGALE_SONG_STATUS_ID,
} from "#src/services/kit/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { consumeKitNightingaleStacks } from "#src/services/kit/effects/consumeKitNightingaleStacks";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { setKitNightingaleCount } from "#src/services/kit/effects/setKitNightingaleCount";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { startKitHauntedNight } from "#src/services/kit/effects/startKitHauntedNight";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getActiveCharacterId } from "#src/services/party/getActiveCharacterId";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { getMoonsignLevel } from "#src/services/party/getMoonsignLevel";

export const ILLUGA_CHARACTER_ID = 10_000_127;
// Shadowless Reflection, as the wiki's talent text gives it: the burst gains Haunted Night's Oriole-Song effect for 20
// Seconds, and while it is active Illuga gains 21 stacks of Nightingale's Song
const HAUNTED_NIGHT_SECONDS = 20;
const NIGHTINGALE_SONG_STACKS = 21;
// The stacks one Geo hit a nearby active party member lands on an enemy spends
const NIGHTINGALE_SONG_STACKS_PER_HIT = 1;
const NIGHTMARE_ORIOLES_CRIT_RATE = 0.1;
const NIGHTMARE_ORIOLES_CRIT_DAMAGE = 0.3;
const NIGHTMARE_ORIOLES_ELEMENTAL_MASTERY = 80;
const SOLARHUNTING_WOLF_DEFENSE = 200;
const AEDON_NIGHTINGALE_SONG_STACKS = 7;
// The stacks counted toward Aedon's next hit, which Haunted Night holds as its count does
const AEDON_STACKS_STATUS_ID = "illuga-aedon-stacks";
const SOLARHUNTING_WOLF_SOURCE = "illuga-solarhunting-wolf";
const LIGHTKEEPERS_OATH_MOONSIGN_SOURCE = "illuga-lightkeepers-oath-moonsign";
// Illuga's behaviour: Shadowless Reflection lights the lamp and starts Haunted Night's Oriole-Song. Each Geo hit a
// Nearby active party member lands on an enemy spends a stack of Nightingale's Song, Illuga's own hits aside, and adds
// The Geo DMG bonus its stack gives, 33.6% of Illuga's Elemental Mastery, read from the burst's proud group. His
// Strikes, charged attack, plunges, skill and burst's hits are his record's alone, and his frames and areas are
// Provisional, read from borrowed donors' gcsim hitmarks and areas.
// Torchforger's Covenant gives each other member Lightkeeper's Oath after his skill or burst, and Constellation 6
// Enhances that Oath. Constellation 2 summons Aedon's hit for every 7 stacks consumed, and Constellation 4 gives the
// Active party member 200 DEF while Haunted Night holds. Nearby and active are read as the deployed team and the member
// On the field. Constellation 1, Vigilant Sentinel, gives him Energy for a Geo-related reaction he triggers on the
// Field. Not built: the stacks from Geo Constructs, which the kit does not model
const CONSTELLATION_1_ENERGY = 12;
const CONSTELLATION_1_ICD_ID = "illuga-c1-icd";
const CONSTELLATION_1_ICD_SECONDS = 15;
// The reactions the game's text counts as Geo-related: every Crystallize, whose shard is Geo, and Lunar-Crystallize
const GEO_REACTION_TYPES: ReadonlySet<ReactionType> = new Set([
  ReactionType.Crystallize,
  ReactionType.LunarCrystallize,
]);
export const createIllugaKitBehaviour = ({ readParameter }: KitRecordReader): KitBehaviour => {
  const nightingaleSongGeoDamageBonus = readParameter("nightingaleSongGeoDamageBonus");
  return {
    burst: {
      onStart: (context) => {
        startKitHauntedNight(context.kitEffectState, context.activeCombatant.characterId, {
          secondsRemaining: HAUNTED_NIGHT_SECONDS,
          stacks: NIGHTINGALE_SONG_STACKS,
        });
        giveLightkeepersOath(context);
      },
    },
    getPartyStrikeBonus: (combatant, { combatant: striker, hit }, _enemy, party, effects) => {
      if (hit.element !== Element.Geo) return {};
      const isOathed = checkHasKitStatus(effects, striker.characterId, LIGHTKEEPERS_OATH_STATUS_ID);
      const isNightingaleBonused =
        striker.characterId !== combatant.characterId &&
        striker.characterId === getActiveCharacterId(party) &&
        checkHasKitStatus(effects, combatant.characterId, HAUNTED_NIGHT_STATUS_ID) &&
        countKitResource(effects, combatant.characterId, NIGHTINGALE_SONG_STATUS_ID) >= NIGHTINGALE_SONG_STACKS_PER_HIT;
      // Constellation 6, Nightmare Orioles, enhances Lightkeeper's Oath to 10% CRIT Rate, 30% CRIT DMG and 80 Elemental
      // Mastery
      const isNightmareOrioles = combatant.constellationCount >= CONSTELLATION_6;
      return {
        ...(isOathed && {
          criticalDamageBonus: isNightmareOrioles ? NIGHTMARE_ORIOLES_CRIT_DAMAGE : LIGHTKEEPERS_OATH_CRIT_DAMAGE,
          criticalRateBonus: isNightmareOrioles ? NIGHTMARE_ORIOLES_CRIT_RATE : LIGHTKEEPERS_OATH_CRIT_RATE,
        }),
        ...(isNightingaleBonused && {
          additiveBaseDamageBonus:
            elementalMasteryMultiplier(combatant, nightingaleSongGeoDamageBonus) * NIGHTINGALE_SONG_STACKS_PER_HIT,
        }),
      };
    },
    onKitEvent: (event, context, combatant) => {
      const { activeCombatant, kitEffectState, party } = context;
      // Constellation 1, Vigilant Sentinel: a Geo-related reaction Illuga triggers on the field gives him 12 Energy
      // Once every 15 seconds
      if (
        combatant.constellationCount >= CONSTELLATION_1 &&
        checkIsOwnReactionTriggered(event, combatant) &&
        activeCombatant.characterId === combatant.characterId &&
        event.reactions.some(({ reactionType }) => GEO_REACTION_TYPES.has(reactionType)) &&
        startKitCooldown(kitEffectState, combatant.characterId, CONSTELLATION_1_ICD_ID, CONSTELLATION_1_ICD_SECONDS)
      )
        gainPartyMemberEnergy(party, combatant, CONSTELLATION_1_ENERGY);
      if (
        event.kind !== KitEventKind.EnemyHit ||
        event.element !== Element.Geo ||
        event.striker.characterId === combatant.characterId ||
        event.striker.characterId !== activeCombatant.characterId
      )
        return;
      const consumed = consumeKitNightingaleStacks(
        kitEffectState,
        combatant.characterId,
        NIGHTINGALE_SONG_STACKS_PER_HIT,
      );
      // Constellation 2, Elk With Fanged Antlers: for every 7 stacks of Nightingale's Song consumed, Aedon summons one
      // Geo Hit of 400% of Elemental Mastery and 200% of DEF on one nearby opponent, as Elemental Burst DMG
      if (consumed === 0 || combatant.constellationCount < CONSTELLATION_2) return;
      const total = countKitResource(kitEffectState.effects, combatant.characterId, AEDON_STACKS_STATUS_ID) + consumed;
      if (checkHasKitStatus(kitEffectState.effects, combatant.characterId, HAUNTED_NIGHT_STATUS_ID))
        setKitNightingaleCount(
          kitEffectState,
          combatant.characterId,
          AEDON_STACKS_STATUS_ID,
          total % AEDON_NIGHTINGALE_SONG_STACKS,
        );
      else
        removeKitEffects(
          kitEffectState,
          (effect) =>
            effect.kind === KitEffectKind.Status &&
            effect.characterId === combatant.characterId &&
            effect.id === AEDON_STACKS_STATUS_ID,
        );
      const summons = Math.floor(total / AEDON_NIGHTINGALE_SONG_STACKS);
      // Aedon's hit is considered Elemental Burst DMG by the talent's text, as gcsim has no folder for Illuga
      for (let summon = 0; summon < summons; summon++)
        castKitSummon(kitEffectState, context.body, combatant, [createAedonHit(combatant)], {
          attackTag: AttackTag.ElementalBurst,
        });
    },
    onStep: (context, combatant) => {
      const { activeCombatant, characterIdCombatantMap, kitEffectState, party } = context;
      const hauntedNight = findKitStatus(kitEffectState.effects, combatant.characterId, HAUNTED_NIGHT_STATUS_ID);
      // Constellation 4, Solarhunting Wolf: while Haunted Night's
      // Oriole-Song is active, nearby active party members gain 200 DEF
      if (hauntedNight && combatant.constellationCount >= CONSTELLATION_4)
        buffKitMember(kitEffectState, activeCombatant.characterId, {
          amount: SOLARHUNTING_WOLF_DEFENSE,
          attribute: Attribute.Defense,
          isEndedOnSwap: true,
          secondsRemaining: hauntedNight.secondsRemaining,
          source: SOLARHUNTING_WOLF_SOURCE,
        });
      if (getMoonsignLevel(characterIdCombatantMap, party) !== MoonsignLevel.AscendantGleam) return;
      const elementalMastery =
        combatant.constellationCount >= CONSTELLATION_6
          ? NIGHTMARE_ORIOLES_ELEMENTAL_MASTERY
          : LIGHTKEEPERS_OATH_ELEMENTAL_MASTERY;
      for (const characterId of getDeployedCharacterIds(party)) {
        const oath = findKitStatus(kitEffectState.effects, characterId, LIGHTKEEPERS_OATH_STATUS_ID);
        if (oath)
          buffKitMember(kitEffectState, characterId, {
            amount: elementalMastery,
            attribute: Attribute.ElementalMastery,
            secondsRemaining: oath.secondsRemaining,
            source: LIGHTKEEPERS_OATH_MOONSIGN_SOURCE,
          });
      }
    },
    skill: { onStart: giveLightkeepersOath },
    skillHolds: [{ onStart: giveLightkeepersOath }],
  };
};
