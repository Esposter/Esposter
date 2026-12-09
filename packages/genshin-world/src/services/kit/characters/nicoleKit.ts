import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitHitbox } from "#src/models/kit/KitHitbox";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { ALBEDO_CHARACTER_ID } from "#src/services/kit/characters/albedoKit";
import { KLEE_CHARACTER_ID } from "#src/services/kit/characters/kleeKit";
import {
  ASCENSION_1_SOURCE,
  CONSTELLATION_2_SOURCE,
  SKILL_BUFF_SOURCE,
} from "#src/services/kit/characters/nicole/constants";
import { createKleeOffset } from "#src/services/kit/characters/nicole/createKleeOffset";
import { getC4Stacks } from "#src/services/kit/characters/nicole/getC4Stacks";
import { getC6DefenceIgnored } from "#src/services/kit/characters/nicole/getC6DefenceIgnored";
import { scheduleProjection } from "#src/services/kit/characters/nicole/scheduleProjection";
import { takeC4Stack } from "#src/services/kit/characters/nicole/takeC4Stack";
import { upgradeAscensionBuff } from "#src/services/kit/characters/nicole/upgradeAscensionBuff";
import { RAZOR_CHARACTER_ID } from "#src/services/kit/characters/razorKit";
import { SUCROSE_CHARACTER_ID } from "#src/services/kit/characters/sucroseKit";
import { checkIsKitHexerei } from "#src/services/kit/checkIsKitHexerei";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

export const NICOLE_CHARACTER_ID = 10_000_131;
// Revelation's shield and the team's ATK buff come on at the skill's hitmark less one frame, which gcsim queues on the
// Character's task (skill.go's QueueCharTask at skillHitmark-1)
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/nicole/skill.go
const SKILL_SNAPSHOT_FRAMES = 8;
// The shield and the buff last 20 seconds, gcsim's skillDur
const SKILL_SECONDS = 20;
// The burst's status lasts 20 seconds, gcsim's burstKey
const BURST_SECONDS = 20;
// The burst starts its status and clears its projections one frame after its hit.
// That is as gcsim's task at burstHitmark+1 does.
// So a hit before that makes no projection.
const BURST_STATUS_FRAMES = 109;
const BURST_STATUS_ID = "nicole-burst";
// Four projections come from one burst at most
const PROJECTION_LIMIT = 4;
// A projection holds a 3-second internal cooldown, gcsim's burstICDKey
const PROJECTION_ICD_SECONDS = 3;
const PROJECTION_ICD_ID = "nicole-burst-projection-icd";
// The offsets are gcsim's meleeOffset and rangeOffset: a projection's hitbox sits about the enemy its burst hits, in
// The world's axes
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/nicole/burst.go
const MELEE_OFFSET = { x: -1.5, z: 2.5 };
const RANGE_OFFSET = { x: -2.5, z: 2.5 };
const PROJECTION_RADIUS = 4.5;
// The hitbox a projection takes by the character it projects, as gcsim's projectionHitbox table has it.
// The default is for a character the table does not name.
const PROJECTION_HITBOXES = new Map<number, KitHitbox>([
  [ALBEDO_CHARACTER_ID, { offset: MELEE_OFFSET, shape: { kind: "box", length: 8, width: 3 } }],
  [KLEE_CHARACTER_ID, { offset: createKleeOffset(MELEE_OFFSET), shape: { kind: "circle", radius: PROJECTION_RADIUS } }],
  [RAZOR_CHARACTER_ID, { offset: MELEE_OFFSET, shape: { kind: "circle", radius: PROJECTION_RADIUS } }],
  [SUCROSE_CHARACTER_ID, { offset: MELEE_OFFSET, shape: { kind: "circle", radius: PROJECTION_RADIUS } }],
]);
const DEFAULT_PROJECTION_HITBOX: KitHitbox = {
  offset: RANGE_OFFSET,
  shape: { kind: "circle", radius: PROJECTION_RADIUS },
};
const ASCENSION_1_SWAP_SECONDS = 3;
const ASCENSION_1_SWAP_ID = "nicole-a1-swap";
const ASCENSION_4_SECONDS = 8;
const CONSTELLATION_1_MULTIPLIER = 6;
const CONSTELLATION_1_ICD_SECONDS = 6;
const CONSTELLATION_1_ICD_ID = "nicole-c1-icd";
const CONSTELLATION_1_HITBOX: KitHitbox = {
  offset: { x: 0, z: 0 },
  shape: { kind: "circle", radius: PROJECTION_RADIUS },
};
const CONSTELLATION_2_AMOUNT = 300;
const CONSTELLATION_4_RATIO = 0.7;
// Nicole's behaviour: her skill's shield and team ATK buff, her burst's projections, her ascensions, and her first,
// Second, Fourth and sixth constellations. Her strikes, charged attack, plunges, and Her skill's and burst's own hits
// Are her record's alone
export const createNicoleKitBehaviour = ({ readParameter }: KitRecordReader): KitBehaviour => {
  const burstProjection = readParameter("burstProjection");
  const skillShieldAtk = readParameter("skillShieldAtk");
  const skillShieldFlat = readParameter("skillShieldFlat");
  const skillBuffRatio = readParameter("skillBuffRatio");
  const skillBuffMax = readParameter("skillBuffMax");

  return {
    burst: {
      // Her burst clears any status it left, and starts its own one frame after its hit, which then counts its
      // Projections
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        removeKitEffects(
          kitEffectState,
          (effect) => effect.kind === KitEffectKind.Status && effect.id === BURST_STATUS_ID,
        );
        scheduleKitTask(kitEffectState, combatant.characterId, toKitSeconds(BURST_STATUS_FRAMES), (tick) => {
          addKitStatus(tick.kitEffectState, combatant.characterId, {
            id: BURST_STATUS_ID,
            secondsRemaining: BURST_SECONDS,
            stacks: 0,
          });
        });
      },
    },
    // Her fourth constellation's flat damage, on her own strikes and on the strikes of the member she is deployed with
    getPartyStrikeBonus: (member, strike, _enemy, party, effects, characterIdCombatantMap) => ({
      additiveBaseDamageBonus:
        getC4Stacks(effects, strike.combatant.characterId, strike.attackTag) > 0
          ? CONSTELLATION_4_RATIO *
            getBuffedCombatant(member, effects, party, characterIdCombatantMap).attributes.attack
          : 0,
      defenseIgnored: getC6DefenceIgnored(member.constellationCount, strike.combatant, effects, CONSTELLATION_6),
    }),
    getStrikeAdditiveBaseDamageBonus: (strike, _enemy, _party, effects) =>
      getC4Stacks(effects, strike.combatant.characterId, strike.attackTag) > 0
        ? CONSTELLATION_4_RATIO * strike.combatant.attributes.attack
        : 0,
    getStrikeDefenceIgnored: (strike, _enemy, _party, effects) =>
      getC6DefenceIgnored(strike.combatant.constellationCount, strike.combatant, effects, CONSTELLATION_6),
    // Her burst projects a copy of the active character's hit onto the enemy it struck, as gcsim's OnEnemyHit hook
    // Does, at most four times and once each 3 seconds
    onKitEvent: (event, context, combatant) => {
      if (event.kind === KitEventKind.EnemyHit) takeC4Stack(context.kitEffectState.effects, event);
      if (event.kind === KitEventKind.CharacterSwapped) {
        // The first ascension gives the character on the field ATK 300 for as long as her skill's buff on it stands,
        // Three seconds After the swap in, at once for a Hexerei, and before the sixth constellation a swap away takes
        // It off the character it Leaves, as gcsim's asc.go does. Her fourth ascension gives her own buff for eight
        // Seconds on each Elemental hit of hers
        if (combatant.ascension < ASCENSION_1) return;
        const { characterId, previousCharacterId } = event;
        if (combatant.constellationCount < CONSTELLATION_6 && previousCharacterId !== undefined)
          removeKitEffects(
            context.kitEffectState,
            (effect) =>
              effect.kind === KitEffectKind.Buff &&
              effect.characterId === previousCharacterId &&
              effect.source === ASCENSION_1_SOURCE,
          );
        // A swap made before the last one's upgrade lands is replaced by this swap's task, as gcsim's a1Src token does
        scheduleKitTask(
          context.kitEffectState,
          combatant.characterId,
          checkIsKitHexerei(characterId) ? 0 : ASCENSION_1_SWAP_SECONDS,
          (tick) => {
            // Her second constellation gives each deployed member ATK 300 with her skill, and while an upgraded
            // Character's buff stands, Lowers the RES of that character's element by a quarter on each enemy within 10
            // Metres of the team, every 0.3 seconds for A second, as gcsim's cons.go does
            // Her fourth constellation gives an upgraded character 0.7 of her attack in flat base damage on each of its
            // Hits that is a Normal, charged, plunging, skill or burst attack, for eight stacks spent one each on the
            // Hits it lands. An upgrade gives Them again only once the character's 16-second cooldown has run out, as
            // Gcsim's c4OnUpgrade does. A Projection carries no Attack tag, so it takes none
            upgradeAscensionBuff(tick, combatant, characterId, CONSTELLATION_2, CONSTELLATION_4, CONSTELLATION_6);
          },
          { id: ASCENSION_1_SWAP_ID },
        );
        return;
      }
      if (event.kind !== KitEventKind.EnemyHit || event.striker.characterId !== context.activeCombatant.characterId)
        return;
      // Her fourth ascension upgrades her own buff on each elemental hit of the active character, as gcsim's a4Init
      // Does
      if (combatant.ascension >= ASCENSION_4 && event.element !== undefined)
        upgradeAscensionBuff(
          context,
          combatant,
          combatant.characterId,
          CONSTELLATION_2,
          CONSTELLATION_4,
          CONSTELLATION_6,
          combatant.constellationCount >= CONSTELLATION_6 ? Infinity : ASCENSION_4_SECONDS,
        );
      // Her first constellation projects Arcane Projection: Unity from each hit of the active character, at six times
      // The Hit's Damage with a 6-second internal cooldown of its own, in a circle of 4.5 metres about the enemy it
      // Struck, as Gcsim's cons.go does
      // Her first constellation projects each hit of the active character on a cooldown of its own, with no burst's
      // Status needed
      if (
        combatant.constellationCount >= CONSTELLATION_1 &&
        startKitCooldown(
          context.kitEffectState,
          combatant.characterId,
          CONSTELLATION_1_ICD_ID,
          CONSTELLATION_1_ICD_SECONDS,
        )
      )
        scheduleProjection(
          context.kitEffectState,
          combatant,
          event,
          CONSTELLATION_1_MULTIPLIER,
          CONSTELLATION_1_HITBOX,
        );
      const burst = findKitStatus(context.kitEffectState.effects, combatant.characterId, BURST_STATUS_ID);
      if (!burst || burst.secondsRemaining <= 0 || (burst.stacks ?? 0) >= PROJECTION_LIMIT) return;
      if (!startKitCooldown(context.kitEffectState, combatant.characterId, PROJECTION_ICD_ID, PROJECTION_ICD_SECONDS))
        return;
      burst.stacks = (burst.stacks ?? 0) + 1;
      scheduleProjection(
        context.kitEffectState,
        combatant,
        event,
        burstProjection,
        PROJECTION_HITBOXES.get(event.striker.characterId) ?? DEFAULT_PROJECTION_HITBOX,
      );
    },
    skill: {
      // Revelation: Uncreated Light shields the team with a Pyro shield scaled by her attack, and gives each deployed
      // Member an ATK buff scaled by her attack, capped at the skill's maximum
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        // Her skill takes off the buff it gave the team before and every ascension and second-constellation buff, as
        // Gcsim's cast does
        removeKitEffects(
          kitEffectState,
          (effect) =>
            effect.kind === KitEffectKind.Buff &&
            (effect.source === SKILL_BUFF_SOURCE ||
              effect.source === ASCENSION_1_SOURCE ||
              effect.source === CONSTELLATION_2_SOURCE),
        );
        scheduleKitTask(kitEffectState, combatant.characterId, toKitSeconds(SKILL_SNAPSHOT_FRAMES), (tick) => {
          const { attack } = getBuffedCombatant(
            combatant,
            tick.kitEffectState.effects,
            tick.party,
            tick.characterIdCombatantMap,
          ).attributes;
          castKitShield(tick, combatant.characterId, {
            element: Element.Pyro,
            health: skillShieldAtk * attack + skillShieldFlat,
            secondsRemaining: SKILL_SECONDS,
          });
          const amount = Math.min(attack * skillBuffRatio, skillBuffMax);
          for (const characterId of getDeployedCharacterIds(tick.party)) {
            buffKitMember(tick.kitEffectState, characterId, {
              amount,
              attribute: Attribute.Attack,
              secondsRemaining: SKILL_SECONDS,
              source: SKILL_BUFF_SOURCE,
            });
            if (combatant.constellationCount >= CONSTELLATION_2)
              buffKitMember(tick.kitEffectState, characterId, {
                amount: CONSTELLATION_2_AMOUNT,
                attribute: Attribute.Attack,
                secondsRemaining: SKILL_SECONDS,
                source: CONSTELLATION_2_SOURCE,
              });
          }
        });
      },
    },
  };
};
