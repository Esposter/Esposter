import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitInfusion } from "#src/models/kit/KitInfusion";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  LINGER_SECONDS,
} from "#src/services/kit/constants";
import { createConstellationSkillChargeBonus } from "#src/services/kit/createConstellationSkillChargeBonus";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitSkillCooldown } from "#src/services/kit/effects/changeKitSkillCooldown";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { countKitStatusStacks } from "#src/services/kit/effects/countKitStatusStacks";
import { getKitInfusion } from "#src/services/kit/effects/getKitInfusion";
import { setKitStatusStacks } from "#src/services/kit/effects/setKitStatusStacks";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { damagePartyMember } from "#src/services/party/damagePartyMember";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";

// Conqueror of Evil: Tamer of Demons, from Ascension 1, raises all of Xiao's DMG by 5% while Bane of All Evil stands,
// And by 5% more every 3 seconds it stands, up to 25% at 12, as the wiki's passive page and gcsim v2.47.2 (MIT)
// "xiao/asc.go" give it. All his damage is Anemo under the burst, so the bonus is to his Anemo DMG Bonus
// https://genshin-impact.fandom.com/wiki/Conqueror_of_Evil:_Tamer_of_Demons
const TAMER_OF_DEMONS_ASCENSION = 1;
const TAMER_OF_DEMONS_DAMAGE_BONUS = 0.05;
const TAMER_OF_DEMONS_INTERVAL_SECONDS = 3;
const TAMER_OF_DEMONS_MAX_STACKS = 5;
const TAMER_OF_DEMONS_SOURCE = "Conqueror of Evil: Tamer of Demons";
// Dissolution Eon: Heaven Fall, from Ascension 4, raises each dash's DMG for each dash within the seconds before it, up
// To 3, a new one restarting them, as the wiki's passive page gives it
// https://genshin-impact.fandom.com/wiki/Dissolution_Eon:_Heaven_Fall
const HEAVEN_FALL_ASCENSION = 4;
const HEAVEN_FALL_MAX_STACKS = 3;

export const XIAO_CHARACTER_ID = 10_000_026;

const CONSTELLATION_2_OFF_FIELD_ENERGY_RECHARGE = 0.25;
const CONSTELLATION_4_DEFENSE_BONUS = 1;
const CONSTELLATION_4_HEALTH_SHARE = 0.5;
// Constellation 6, as gcsim (MIT, v2.47.2) xiao/cons.go gives it: under Bane of All Evil, the second hit of one Plunge
// Attack on an enemy resets his skill's cooldown; the 1.2 seconds after it (72 frames) count no plunge hit. Each landed
// Plunge Attack starts its own count, so hits from separate ones never add up
const CONSTELLATION_6_GATE_ID = "xiao-constellation-6-gate";
const CONSTELLATION_6_GATE_SECONDS = 1.2;
const CONSTELLATION_6_PLUNGE_HITS = 2;
const CONSTELLATION_6_PLUNGE_HITS_ID = "xiao-constellation-6-plunge-hits";
// Counts a plunge hit toward Constellation 6 while Bane of All Evil, his plunges' infusion, stands.
// The second resets his skill's cooldown and opens the gate.
const countConstellation6Plunge = ({ kitEffectState, party }: KitContext, characterId: number): void => {
  if (
    !getKitInfusion(kitEffectState.effects, characterId) ||
    checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_6_GATE_ID)
  )
    return;
  const plungeHits = countKitStatusStacks(kitEffectState.effects, characterId, CONSTELLATION_6_PLUNGE_HITS_ID) + 1;
  if (plungeHits < CONSTELLATION_6_PLUNGE_HITS) {
    setKitStatusStacks(kitEffectState, characterId, CONSTELLATION_6_PLUNGE_HITS_ID, plungeHits);
    return;
  }
  setKitStatusStacks(kitEffectState, characterId, CONSTELLATION_6_PLUNGE_HITS_ID, 0);
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_6_GATE_ID,
    secondsRemaining: CONSTELLATION_6_GATE_SECONDS,
  });
  const { skillCooldownSeconds } = getPartyMember(party, characterId);
  changeKitSkillCooldown(party, characterId, -skillCooldownSeconds);
};
// Xiao's behaviour: Lemniscatic Wind Cycling's dash lands from a summon cast where he stands, carrying from Ascension 4
// Heaven Fall's stacks of the dashes before it. Bane of All Evil is an Anemo infusion converting his attacks with its
// DMG Bonus, ended as he leaves the field, which drains his HP each second and from Ascension 1 gives Tamer of Demons'
// Anemo DMG Bonus while it stands
// Constellations 1, 2, 4 and 6 are built: the second hit of one plunge on an enemy under Bane of All Evil resets the
// Skill's cooldown, and Constellation 2's Energy Recharge reads whether he is on the field, as a swap leaves it
export const createXiaoKitBehaviour = ({
  kit,
  readHits,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const baneOfAllEvilDamageBonus = readParameter("baneOfAllEvilDamageBonus");
  const drainShare = readParameter("drainShare");
  const baneOfAllEvilSeconds = readSeconds("baneOfAllEvil");
  const drainFirstTickSeconds = readSeconds("drainFirstTick");
  const drainIntervalSeconds = readSeconds("drainInterval");
  const lastDrainSeconds = readSeconds("lastDrain");
  const heavenFallSeconds = readSeconds("heavenFall");
  // The dash at each count of Heaven Fall's stacks before it, from none up
  const dashHits = readHits("dash");
  const dashHit = takeOne(dashHits);
  // Whether an effect is the summon one of Xiao's dashes lands from
  const checkIsDash = (effect: KitEffect, characterId: number): effect is KitSummon =>
    effect.kind === KitEffectKind.Summon &&
    effect.combatant.characterId === characterId &&
    effect.hits.some((hit) => dashHits.includes(hit));
  // The dash lands from a summon cast where Xiao stands, so its start can choose its bonus. From Ascension 4 that
  // Summon stands as long as its Heaven Fall stack, so a dash reads its stacks off those standing and restarts them
  const castDash = ({ activeCombatant: combatant, body, kitEffectState }: KitContext): void => {
    if (combatant.ascension < HEAVEN_FALL_ASCENSION) {
      castKitSummon(kitEffectState, body, combatant, [dashHit], { attackTag: AttackTag.ElementalSkill });
      return;
    }
    const dashes = kitEffectState.effects.filter((effect) => checkIsDash(effect, combatant.characterId));
    for (const dash of dashes) dash.secondsRemaining = heavenFallSeconds;
    const hit = takeOne(dashHits, Math.min(dashes.length, HEAVEN_FALL_MAX_STACKS));
    castKitSummon(kitEffectState, body, combatant, [hit], {
      attackTag: AttackTag.ElementalSkill,
      secondsRemaining: heavenFallSeconds,
    });
  };
  // Bane of All Evil: an Anemo infusion converting Xiao's attacks, each carrying the table's DMG Bonus, until the burst
  // Ends or he leaves the field, which the infusion ends as a swap does. Fields drain his current HP each second and
  // Give Tamer of Demons' bonus from Ascension 1, which each run only while the infusion stands
  const castBaneOfAllEvil = ({ activeCombatant: combatant, body: { position }, kitEffectState }: KitContext): void => {
    const { characterId } = combatant;
    const centre = { x: position.x, z: position.z };
    const infusion: KitInfusion = {
      characterId,
      damageBonus: baneOfAllEvilDamageBonus,
      element: Element.Anemo,
      isConverted: true,
      isEndedOnSwap: true,
      kind: KitEffectKind.Infusion,
      secondsRemaining: baneOfAllEvilSeconds,
    };
    addKitEffect(kitEffectState, infusion);
    castKitField(kitEffectState, characterId, centre, {
      nextTickSeconds: drainFirstTickSeconds,
      onTick: ({ kitEffectState: tickKitEffectState, party }) => {
        if (!tickKitEffectState.effects.includes(infusion)) return;
        damagePartyMember(party, characterId, getPartyMember(party, characterId).healthShare * drainShare, {
          sourceCharacterId: characterId,
        });
      },
      secondsRemaining: lastDrainSeconds + LINGER_SECONDS,
      tickIntervalSeconds: drainIntervalSeconds,
    });
    if (combatant.ascension >= TAMER_OF_DEMONS_ASCENSION)
      castKitField(kitEffectState, characterId, centre, {
        nextTickSeconds: 0,
        onTick: ({ kitEffectState: tickKitEffectState }, tickIndex) => {
          if (!tickKitEffectState.effects.includes(infusion)) return;
          buffKitMember(tickKitEffectState, characterId, {
            amount: TAMER_OF_DEMONS_DAMAGE_BONUS * (tickIndex + 1),
            attribute: Attribute.AnemoDamageBonus,
            isEndedOnSwap: true,
            secondsRemaining: infusion.secondsRemaining,
            source: TAMER_OF_DEMONS_SOURCE,
          });
        },
        secondsRemaining: TAMER_OF_DEMONS_INTERVAL_SECONDS * (TAMER_OF_DEMONS_MAX_STACKS - 1) + LINGER_SECONDS,
        tickIntervalSeconds: TAMER_OF_DEMONS_INTERVAL_SECONDS,
      });
  };
  return {
    burst: { onStart: castBaneOfAllEvil },
    // Dissolution Eon: Destroyer of Worlds, from Constellation 1: Lemniscatic Wind Cycling gains one more charge
    // Constellation 2's Energy Recharge reads whether Xiao is on the field from the deployed team's flags
    // Transcension: Extinction of Suffering, from Constellation 4: while his HP is under half, he gains a 100% DEF
    // Bonus
    getPassiveBonuses: (combatant, healthShare, deployedCombatants) => {
      const self = deployedCombatants.find(({ characterId }) => characterId === combatant.characterId);
      const bonuses: { amount: number; attribute: Attribute }[] = [];
      if (combatant.constellationCount >= CONSTELLATION_2 && self !== undefined && !self.isOnField)
        bonuses.push({ amount: CONSTELLATION_2_OFF_FIELD_ENERGY_RECHARGE, attribute: Attribute.EnergyRecharge });
      if (combatant.constellationCount >= CONSTELLATION_4 && healthShare < CONSTELLATION_4_HEALTH_SHARE)
        bonuses.push({ amount: CONSTELLATION_4_DEFENSE_BONUS, attribute: Attribute.DefensePercent });
      return bonuses;
    },
    getSkillChargeBonus: createConstellationSkillChargeBonus(CONSTELLATION_1),
    onKitEvent: (event, context, combatant) => {
      if (combatant.constellationCount < CONSTELLATION_6) return;
      // A landed plunge starts its own count
      if (event.kind === KitEventKind.PlungeStarted && event.characterId === combatant.characterId)
        setKitStatusStacks(context.kitEffectState, combatant.characterId, CONSTELLATION_6_PLUNGE_HITS_ID, 0);
      else if (
        event.kind === KitEventKind.DamageTaken &&
        event.striker.characterId === combatant.characterId &&
        event.attackTag === AttackTag.PlungingAttack &&
        // A collision during a fall is no hit of the plunge it leads to, as gcsim queues the count on the landing only
        event.hit !== kit.plungeCollision
      )
        countConstellation6Plunge(context, combatant.characterId);
    },
    skill: { onStart: castDash },
  };
};
