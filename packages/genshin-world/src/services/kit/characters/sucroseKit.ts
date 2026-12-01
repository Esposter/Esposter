import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { Element } from "#src/models/shared/Element";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ElementDamageBonusAttributeMap } from "#src/services/combat/damage/ElementDamageBonusAttributeMap";
import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import { CONSTELLATION_1, CONSTELLATION_4, LINGER_SECONDS } from "#src/services/kit/constants";
import { createAheadBody } from "#src/services/kit/createAheadBody";
import { createConstellationSkillChargeBonus } from "#src/services/kit/createConstellationSkillChargeBonus";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitSkillCooldown } from "#src/services/kit/effects/changeKitSkillCooldown";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { findAbsorbedElement } from "#src/services/kit/findAbsorbedElement";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// Measured: gcsim v2.47.2 (MIT) sucrose/burst.go, Forbidden Creation's field five metres ahead of the body and its
// Absorb check four metres ahead, the absorbing enemy's aura taken from the first aura of Pyro, Hydro, Electro or Cryo
// An enemy within its reach carries
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/sucrose/burst.go
const BURST_OFFSET_METRES = 5;
const ABSORB_CHECK_OFFSET_METRES = 4;
// Sucrose's passives and constellations, as gcsim v2.47.2 (MIT) gives them. A1 raises the Elemental Mastery of the
// Members of the swirled element by 50 for 8 seconds on a Swirl she triggers, and A4 gives the rest of the team 20% of
// Her Elemental Mastery for 8 seconds on each skill and burst hit. Constellation 2 lengthens the burst by 2 seconds,
// And Constellation 6 gives the team 20% DMG Bonus of the absorbed element for the seconds the field has left when it
// Absorbs one, as talent 436's text gives it during Forbidden Creation's duration
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/sucrose/asc.go
const SWIRL_ASCENSION = 1;
const SWIRL_ELEMENTAL_MASTERY_BONUS = 50;
const SWIRL_SECONDS = 8;
const SWIRL_SOURCE = "sucrose-swirl";
const SKILL_BURST_ASCENSION = 4;
const SKILL_BURST_ELEMENTAL_MASTERY_SHARE = 0.2;
const SKILL_BURST_SECONDS = 8;
const SKILL_BURST_SOURCE = "sucrose-skill-burst";
const FORBIDDEN_CREATION_CONSTELLATION = 2;
const FORBIDDEN_CREATION_EXTRA_SECONDS = 2;
const ABSORBED_ELEMENT_CONSTELLATION = 6;
const ABSORBED_ELEMENT_DAMAGE_BONUS = 0.2;
const ABSORBED_ELEMENT_SOURCE = "sucrose-absorbed-element";

export const SUCROSE_CHARACTER_ID = 10_000_043;

const ALCHEMANIA_ATTACKS = 7;
const ALCHEMANIA_MIN_CUT_SECONDS = 1;
const ALCHEMANIA_CUT_RANGE_SECONDS = 6;
const ALCHEMANIA_STATUS_ID = "sucrose-alchemania";
// Sucrose's behaviour: Forbidden Creation-Isomer 75 / Type II sets its field ahead of her, whose Anemo tick lands from
// A summon while it lasts, and whose absorb check takes the first aura an enemy within its reach carries, the absorbed
// Element's hit then landing on every tick. Her passives and Constellations 1, 2, 4 and 6 are built. The skill's pull
// Is not, as no enemy moves on a kit's terms. Her Hexerei team bonus is not built, though the team's Hexerei count is
// Read by checkIsKitSecretRite, as the bonus itself is the team effect every Hexerei kit waits on
export const createSucroseKitBehaviour = ({
  kit,
  readArea,
  readHit,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const [skillHit] = kit.elementalSkill.hits;
  const burstTickHit = readHit("burstTick");
  const absorbedHitMultiplier = readParameter("forbiddenCreationAbsorbedMultiplier");
  const forbiddenCreationSeconds = readParameter("forbiddenCreationSeconds");
  const burstFirstTickSeconds = readSeconds("burstFirstTick");
  const burstTickIntervalSeconds = readSeconds("burstTickInterval");
  // The field's last tick falls a few frames past its seconds
  const burstLastTickMarginSeconds = readSeconds("burstLastTickMargin");
  const absorbCheckArea = readArea("absorbCheck");
  const absorbCheckFirstSeconds = readSeconds("absorbCheckFirst");
  const absorbCheckIntervalSeconds = readSeconds("absorbCheckInterval");
  return {
    // The burst's two fields are set as it is cast: the Anemo tick's, and the absorb check's, which lands the absorbed
    // Element's hit on every tick once an enemy's aura is taken, and which takes one only once.
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        const centreBody = createAheadBody(body, BURST_OFFSET_METRES);
        const absorbBody = createAheadBody(body, ABSORB_CHECK_OFFSET_METRES);
        const isConstellation2 = combatant.constellationCount >= FORBIDDEN_CREATION_CONSTELLATION;
        const durationSeconds = forbiddenCreationSeconds + (isConstellation2 ? FORBIDDEN_CREATION_EXTRA_SECONDS : 0);
        const secondsRemaining = durationSeconds + burstLastTickMarginSeconds + LINGER_SECONDS;
        let absorbedElement: Element | undefined;
        const centre = { x: centreBody.position.x, z: centreBody.position.z };
        const anemoTickField = castKitField(kitEffectState, combatant.characterId, centre, {
          nextTickSeconds: burstFirstTickSeconds,
          onTick: ({ kitEffectState: tickState }) => {
            castKitSummon(tickState, centreBody, combatant, [burstTickHit], { attackTag: AttackTag.ElementalBurst });
            if (absorbedElement !== undefined)
              castKitSummon(
                tickState,
                centreBody,
                combatant,
                [{ ...burstTickHit, element: absorbedElement, talentMultiplier: absorbedHitMultiplier }],
                { attackTag: AttackTag.ElementalBurst },
              );
          },
          secondsRemaining,
          tickIntervalSeconds: burstTickIntervalSeconds,
        });
        castKitField(kitEffectState, combatant.characterId, centre, {
          nextTickSeconds: absorbCheckFirstSeconds,
          onTick: ({ enemyMap, kitEffectState: tickState, party }) => {
            if (absorbedElement !== undefined) return;
            absorbedElement = findAbsorbedElement(
              [...enemyMap.values()].filter((enemy) => checkIsInAttackArea(absorbCheckArea, absorbBody, enemy)),
            );
            if (absorbedElement === undefined || combatant.constellationCount < ABSORBED_ELEMENT_CONSTELLATION) return;
            buffKitTeam(tickState, party, {
              amount: ABSORBED_ELEMENT_DAMAGE_BONUS,
              attribute: ElementDamageBonusAttributeMap[absorbedElement],
              // The bonus runs during Forbidden Creation's duration, so the seconds the field has left, less the margin
              // And linger its schedule adds past that duration
              secondsRemaining: anemoTickField.secondsRemaining - burstLastTickMarginSeconds - LINGER_SECONDS,
              source: ABSORBED_ELEMENT_SOURCE,
            });
          },
          secondsRemaining,
          tickIntervalSeconds: absorbCheckIntervalSeconds,
        });
      },
    },
    // Clustered Vacuum Field, from Constellation 1, gives Astable Anemohypostasis Creation one more charge
    getSkillChargeBonus: createConstellationSkillChargeBonus(CONSTELLATION_1),
    onKitEvent: (event, { activeCombatant, characterIdCombatantMap, kitEffectState, party, random }, combatant) => {
      const members = getDeployedCharacterIds(party);
      if (event.kind === KitEventKind.ReactionTriggered) {
        if (combatant.ascension < SWIRL_ASCENSION || event.striker.characterId !== combatant.characterId) return;
        for (const reaction of event.reactions) {
          if (reaction.reactionType !== ReactionType.Swirl || reaction.element === undefined) continue;
          for (const characterId of members)
            if (characterIdCombatantMap.get(characterId)?.element === reaction.element)
              buffKitMember(kitEffectState, characterId, {
                amount: SWIRL_ELEMENTAL_MASTERY_BONUS,
                attribute: Attribute.ElementalMastery,
                secondsRemaining: SWIRL_SECONDS,
                source: SWIRL_SOURCE,
              });
        }
      } else if (event.kind === KitEventKind.DamageTaken) {
        if (
          combatant.ascension < SKILL_BURST_ASCENSION ||
          event.striker.characterId !== combatant.characterId ||
          (event.hit !== skillHit && event.hit !== burstTickHit)
        )
          return;
        const amount = elementalMasteryMultiplier(event.striker, SKILL_BURST_ELEMENTAL_MASTERY_SHARE);
        for (const characterId of members)
          if (characterId !== combatant.characterId)
            buffKitMember(kitEffectState, characterId, {
              amount,
              attribute: Attribute.ElementalMastery,
              secondsRemaining: SKILL_BURST_SECONDS,
              source: SKILL_BURST_SOURCE,
            });
      } else if (event.kind === KitEventKind.NormalAttackLanded || event.kind === KitEventKind.ChargedAttackLanded) {
        // Measured: gcsim v2.47.2 (MIT) sucrose/cons.go, Alchemania: every seventh normal or charged attack that
        // Strikes an enemy cuts Astable's cooldown by 1 to 7 seconds, the kit's own range: the cached wiki page gives
        // No range text to check it against. Gcsim's code draws whole seconds from 1 to 6, which this does not follow:
        // The cut is drawn from the World's random source as a fraction of a second. The kit counts an attack at its
        // First hit's hitmark whether or not it struck anything, which is the kit's NormalAttackLanded
        // And ChargedAttackLanded, where gcsim counts only the Attacks that
        // Strike https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/sucrose/cons.go
        if (combatant.constellationCount < CONSTELLATION_4 || activeCombatant.characterId !== combatant.characterId)
          return;
        const { characterId } = combatant;
        const previousStacks = findKitStatus(kitEffectState.effects, characterId, ALCHEMANIA_STATUS_ID)?.stacks ?? 0;
        // The count is the status's stacks, which do not run out, so the seventh attack is the one that finds six
        const stacks = (previousStacks + 1) % ALCHEMANIA_ATTACKS;
        addKitStatus(kitEffectState, characterId, { id: ALCHEMANIA_STATUS_ID, secondsRemaining: Infinity, stacks });
        if (stacks === 0)
          changeKitSkillCooldown(
            party,
            characterId,
            -(ALCHEMANIA_MIN_CUT_SECONDS + random() * ALCHEMANIA_CUT_RANGE_SECONDS),
          );
      }
    },
  };
};
