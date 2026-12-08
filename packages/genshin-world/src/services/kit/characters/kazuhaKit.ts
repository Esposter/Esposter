import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ElementDamageBonusAttributeMap } from "#src/services/combat/damage/ElementDamageBonusAttributeMap";
import { addInfusion } from "#src/services/kit/characters/kazuha/addInfusion";
import { castConstellation2Field } from "#src/services/kit/characters/kazuha/castConstellation2Field";
import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import { ASCENSION_4, CONSTELLATION_2, CONSTELLATION_4, LINGER_SECONDS } from "#src/services/kit/constants";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { findAbsorbedElement } from "#src/services/kit/findAbsorbedElement";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { LocomotionState } from "genshin-engine/pure";

// Measured: gcsim (MIT) kazuha/cons.go, Chihayaburu's and Kazuha Slash's cooldowns each drop by a tenth from
// Constellation 1, which the table's 360 and 540 frames become 324 and 486 with
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kazuha/cons.go
const PRESS_AND_HOLD_CONSTELLATION = 1;
const COOLDOWN_CONSTELLATION_MULTIPLIER = 0.9;
const POETICS_ELEMENTAL_DAMAGE_BONUS_SHARE = 0.0004;
const POETICS_SECONDS = 8;
const POETICS_SOURCE = "kazuha-poetics-of-fuubutsu";
// Constellation 4's energy, as the game's text gives it: while his Energy is under 45, Chihayaburu's press regenerates
// 3 Energy, its hold 4, and each second he glides regenerates 2
const CONSTELLATION_4_ENERGY_CEILING = 45;
const CONSTELLATION_4_PRESS_ENERGY = 3;
const CONSTELLATION_4_HOLD_ENERGY = 4;
const CONSTELLATION_4_GLIDE_ENERGY_PER_SECOND = 2;

export const KAZUHA_CHARACTER_ID = 10_000_047;
// Constellation 4's energy, given to him while his Energy is under its ceiling
const regainConstellation4Energy = ({ activeCombatant, party }: KitContext, energy: number): void => {
  if (
    activeCombatant.constellationCount < CONSTELLATION_4 ||
    getPartyMember(party, activeCombatant.characterId).energy >= CONSTELLATION_4_ENERGY_CEILING
  )
    return;
  gainPartyMemberEnergy(party, activeCombatant, energy);
};
// Kazuha's behaviour: Chihayaburu's press and hold and Kazuha Slash each give him Constellation 6's infusion, and
// Kazuha Slash casts its Autumn Whirlwind with its absorb check. Constellation 1 shortens his skill cooldowns, and
// Constellation 2's field gives Elemental Mastery within the Autumn Whirlwind.
// Poetics of Fuubutsu is built from Ascension 4. The absorption of the Chihayaburu from Ascension 1 is not built.
// Constellation 4's Energy under 45 effects are built: the press, the hold and each second of gliding restore Energy
// Measured: gcsim (MIT) kazuha/cons.go, from Constellation 2 the Autumn Whirlwind's field, 9 metres round where he cast
// It, checks every half second: the active member within it gains 200 Elemental Mastery for a second, and Kazuha too
// When he is off the field. Its effects do not stack, so each check restarts the one before it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kazuha/cons.go
export const createKazuhaKitBehaviour = ({
  readArea,
  readHits,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const tickHits = readHits("autumnWhirlwindTicks");
  const elementalTickMultiplier = readParameter("autumnWhirlwindAbsorptionMultiplier");
  // The Autumn Whirlwind's absorb check takes the first aura of Pyro, Hydro, Electro or Cryo an enemy within its
  // Reach carries, and each tick after it lands its elemental tick in that element just ahead of its Anemo tick, as
  // Gcsim v2.47.2 (MIT) kazuha/burst.go gives it, its field lasting past its last check as a summon's does
  // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kazuha/burst.go
  const absorbCheckArea = readArea("absorbCheck");
  const absorbCheckFirstSeconds = readSeconds("absorbCheckFirst");
  const absorbCheckIntervalSeconds = readSeconds("absorbCheckInterval");
  const absorbCheckLastSeconds = readSeconds("absorbCheckLast");
  return {
    // The slash strikes where Kazuha stands, and its Autumn Whirlwind is a summon cast at his body that ticks from
    // There. Its absorb check is a field set beside it, which takes an element only once and then lands that element's
    // Tick ahead of each tick still to come
    burst: {
      onStart: (context) => {
        addInfusion(context);
        const { activeCombatant: combatant, body, kitEffectState } = context;
        const whirlwind = castKitSummon(kitEffectState, body, combatant, tickHits, {
          attackTag: AttackTag.ElementalBurst,
        });
        let isAbsorbed = false;
        castKitField(kitEffectState, combatant.characterId, whirlwind.body.position, {
          nextTickSeconds: absorbCheckFirstSeconds,
          onTick: ({ enemyMap }) => {
            if (isAbsorbed) return;
            const element = findAbsorbedElement(
              [...enemyMap.values()].filter((enemy) => checkIsInAttackArea(absorbCheckArea, whirlwind.body, enemy)),
            );
            if (element === undefined) return;
            isAbsorbed = true;
            whirlwind.hits = whirlwind.hits.flatMap((hit) =>
              hit.hitmarkSeconds > whirlwind.elapsedSeconds
                ? [{ ...hit, element, talentMultiplier: elementalTickMultiplier }, hit]
                : [hit],
            );
          },
          secondsRemaining: absorbCheckLastSeconds + LINGER_SECONDS,
          tickIntervalSeconds: absorbCheckIntervalSeconds,
        });
        if (combatant.constellationCount >= CONSTELLATION_2)
          castConstellation2Field(kitEffectState, combatant.characterId, whirlwind);
      },
    },
    getSkillCooldownMultiplier: ({ activeCombatant: combatant }) =>
      combatant.constellationCount >= PRESS_AND_HOLD_CONSTELLATION ? COOLDOWN_CONSTELLATION_MULTIPLIER : 1,
    onKitEvent: (event, { characterIdCombatantMap, kitEffectState, party }, combatant) => {
      // Poetics of Fuubutsu, Kazuha's Ascension 4 passive as its text gives it: a
      // Swirl he triggers gives each party member An Elemental DMG
      // Bonus to the absorbed element of 0.04% for every point of his Elemental Mastery, for 8 seconds
      if (
        event.kind !== KitEventKind.ReactionTriggered ||
        combatant.ascension < ASCENSION_4 ||
        event.striker.characterId !== combatant.characterId
      )
        return;
      for (const { element, reactionType } of event.reactions) {
        if (reactionType !== ReactionType.Swirl || element === undefined) continue;
        const buffedCombatant = getBuffedCombatant(combatant, kitEffectState.effects, party, characterIdCombatantMap);
        buffKitTeam(kitEffectState, party, {
          amount: elementalMasteryMultiplier(buffedCombatant, POETICS_ELEMENTAL_DAMAGE_BONUS_SHARE),
          attribute: ElementDamageBonusAttributeMap[element],
          secondsRemaining: POETICS_SECONDS,
          source: POETICS_SOURCE,
        });
      }
    },
    onStep: (context, combatant, stepSeconds) => {
      if (
        context.activeCombatant.characterId !== combatant.characterId ||
        context.locomotionState !== LocomotionState.Glide
      )
        return;
      regainConstellation4Energy(context, CONSTELLATION_4_GLIDE_ENERGY_PER_SECOND * stepSeconds);
    },
    skill: {
      onStart: (context) => {
        addInfusion(context);
        regainConstellation4Energy(context, CONSTELLATION_4_PRESS_ENERGY);
      },
    },
    skillHolds: [
      {
        onStart: (context) => {
          addInfusion(context);
          regainConstellation4Energy(context, CONSTELLATION_4_HOLD_ENERGY);
        },
      },
    ],
  };
};
