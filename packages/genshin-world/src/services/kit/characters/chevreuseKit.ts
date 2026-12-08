import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitHitbox } from "#src/models/kit/KitHitbox";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  STRIKE_TARGETING_AREA,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { changeKitSkillCooldown } from "#src/services/kit/effects/changeKitSkillCooldown";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";

export const CHEVREUSE_CHARACTER_ID = 10_000_090;
const CONSTELLATION_4_SECONDS = 6;
const CONSTELLATION_4_SHOTS = 2;
const CONSTELLATION_4_STATUS_ID = "chevreuse-constellation-4";
// Constellation 1, as gcsim (MIT, v2.47.2) chevreuse/cons.go gives it: an Overloaded reaction the active character
// Triggers, on a team of only Pyro and Electro characters, gives it 6 Energy, once every 10 seconds
const CONSTELLATION_1_ENERGY = 6;
const CONSTELLATION_1_ICD_ID = "chevreuse-c1-icd";
const CONSTELLATION_1_ICD_SECONDS = 10;
// Constellation 2, Sniper Induced Explosion, as gcsim (MIT, v2.47.2) chevreuse/cons.go gives it: after her hold hits a
// Target, two Pyro explosions of radius 3 land 1.5 metres to either side of the body's facing, each 0.6 to 1 second
// Later at 120% of her Skill DMG, and once every 10 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/chevreuse/cons.go
const CONSTELLATION_2_ICD_ID = "chevreuse-c2-icd";
const CONSTELLATION_2_ICD_SECONDS = 10;
const CONSTELLATION_2_BOMB_OFFSET = 1.5;
const CONSTELLATION_2_BOMB_RADIUS = 3;
const CONSTELLATION_2_BOMB_MIN_DELAY_SECONDS = 0.6;
const CONSTELLATION_2_BOMB_DELAY_RANGE_SECONDS = 0.4;
const CONSTELLATION_2_BOMB_HIT: KitHit = {
  attackTag: AttackTag.ElementalSkill,
  element: Element.Pyro,
  gauge: 1,
  hitArea: { ...STRIKE_TARGETING_AREA, radius: CONSTELLATION_2_BOMB_RADIUS },
  hitmarkSeconds: 0,
  poiseDamage: 25,
  talentMultiplier: 1.2,
};
// Overloaded reactions set the Overcharged Ball going for the next hold, as gcsim's overcharged-ball subscription does,
// Whoever triggers them, until a hold casts the ball
const OVERCHARGED_BALL_STATUS_ID = "chevreuse-overcharged-ball";
const VERTICAL_FORCE_ATK_PER_1000_MAX_HEALTH = 0.01;
const VERTICAL_FORCE_ATK_MAX = 0.4;
const PYRO_ELECTRO_ELEMENTS = new Set<Element>([Element.Electro, Element.Pyro]);
const VERTICAL_FORCE_SECONDS = 30;
const VERTICAL_FORCE_SOURCE = "chevreuse-ascension-4";

const grantVerticalForce = ({
  activeCombatant: combatant,
  characterIdCombatantMap,
  kitEffectState,
  party,
}: KitContext): void => {
  const maxHealth = getKitMaxHealth(combatant, kitEffectState.effects, party, characterIdCombatantMap);
  const amount = Math.min((maxHealth / 1000) * VERTICAL_FORCE_ATK_PER_1000_MAX_HEALTH, VERTICAL_FORCE_ATK_MAX);
  for (const characterId of getDeployedCharacterIds(party)) {
    const member = characterIdCombatantMap.get(characterId);
    if (!member?.element || !PYRO_ELECTRO_ELEMENTS.has(member.element)) continue;
    buffKitMember(kitEffectState, characterId, {
      amount,
      attribute: Attribute.AttackPercent,
      secondsRemaining: VERTICAL_FORCE_SECONDS,
      source: VERTICAL_FORCE_SOURCE,
    });
  }
};
// Whether the team is only Pyro and Electro characters, with at least one of each, as Ascension 1's check reads it
const checkIsPyroElectroTeam = ({ characterIdCombatantMap, party }: KitContext): boolean => {
  const elements = getDeployedCharacterIds(party).map(
    (characterId) => characterIdCombatantMap.get(characterId)?.element,
  );
  return (
    elements.every((element) => element !== undefined && PYRO_ELECTRO_ELEMENTS.has(element)) &&
    elements.includes(Element.Pyro) &&
    elements.includes(Element.Electro)
  );
};
// A hold the Constellation 4 status lets through spends one of its shots, and cuts its cooldown back to none. A hold
// Starts only once her skill is ready, so its cooldown was none before the start, and the cut takes all it runs
const waiveHoldCooldown = ({ activeCombatant: combatant, kitEffectState, party }: KitContext): void => {
  const waiver = findKitStatus(kitEffectState.effects, combatant.characterId, CONSTELLATION_4_STATUS_ID);
  if (!waiver || waiver.secondsRemaining <= 0 || (waiver.stacks ?? 0) <= 0) return;
  waiver.stacks = (waiver.stacks ?? 0) - 1;
  const { skillCooldownSeconds } = getPartyMember(party, combatant.characterId);
  changeKitSkillCooldown(party, combatant.characterId, -skillCooldownSeconds);
};
// Constellation 2's two explosions, from a hold's hit on an enemy, bursting 1.5 metres either side of the body's facing
const onHoldStrike = ({ kitEffectState, random }: KitContext, { body, combatant }: KitStrike, enemy: Enemy): void => {
  if (
    combatant.constellationCount < CONSTELLATION_2 ||
    !startKitCooldown(kitEffectState, combatant.characterId, CONSTELLATION_2_ICD_ID, CONSTELLATION_2_ICD_SECONDS)
  )
    return;
  for (const lateral of [-CONSTELLATION_2_BOMB_OFFSET, CONSTELLATION_2_BOMB_OFFSET]) {
    const hitbox: KitHitbox = {
      offset: { x: Math.cos(body.facing) * lateral, z: -Math.sin(body.facing) * lateral },
      shape: { kind: "circle", radius: CONSTELLATION_2_BOMB_RADIUS },
    };
    const delaySeconds = CONSTELLATION_2_BOMB_MIN_DELAY_SECONDS + random() * CONSTELLATION_2_BOMB_DELAY_RANGE_SECONDS;
    scheduleKitTask(kitEffectState, combatant.characterId, delaySeconds, (tickContext) => {
      queueKitPassiveHit(tickContext, combatant, CONSTELLATION_2_BOMB_HIT, enemy, hitbox);
    });
  }
};
// Chevreuse's behaviour: an Overloaded reaction sets the Overcharged Ball going, and the hold casts the ball in place
// Of Its own shot while it is going, spending it. Constellation 2 is built: a hold's hit on an enemy sets off two Pyro
// Explosions, from the plain hold's and the Overcharged Ball's hits alike. Constellation 4 is built: Ring of Bursting
// Grenades sets a status that the next two holds spend, and a hold it lets through starts with no cooldown.
// Constellation 1 is built: the active character gains 6 Energy from its Overloaded, on a team of only Pyro and
// Electro. Ascension 1's Coordinated Tactics, the Pyro and Electro RES cut on the enemies Overloaded hits, is not
// Applied, as the kit does not apply it to other members. Constellation 6 needs the hold's 12-second healing effect
// And the team heals it triggers
export const createChevreuseKitBehaviour = ({ kit }: KitRecordReader): KitBehaviour => {
  const hold = takeOne(kit.elementalSkillHolds ?? []);
  return {
    // Ring of Bursting Grenades sets the Constellation 4 waiver going, its two shots and six seconds restarted by each
    // Ring
    burst: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        // Constellation 4: Ring of Bursting Grenades lets the next two holds within six seconds start with no cooldown.
        // Each hold it lets through spends one of the status's two shots.
        // The gcsim (MIT) chevreuse/burst.go and skill.go give it that way.
        // `https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/chevreuse/skill.go`
        if (combatant.constellationCount < CONSTELLATION_4) return;
        addKitStatus(kitEffectState, combatant.characterId, {
          id: CONSTELLATION_4_STATUS_ID,
          secondsRemaining: CONSTELLATION_4_SECONDS,
          stacks: CONSTELLATION_4_SHOTS,
        });
      },
    },
    // Overloaded from any source sets the ball going on the team's Chevreuse, as gcsim's subscription does, until a
    // Hold casts it. The status has no end, so it stands until a hold spends it
    onKitEvent: (event, context, combatant) => {
      if (
        event.kind !== KitEventKind.ReactionTriggered ||
        !event.reactions.some(({ reactionType }) => reactionType === ReactionType.Overloaded)
      )
        return;
      // Constellation 1: the active character's Overloaded, on a Pyro-and-Electro-only team at Ascension 1, gives it
      // Energy
      if (
        combatant.constellationCount >= CONSTELLATION_1 &&
        combatant.ascension >= ASCENSION_1 &&
        event.striker.characterId !== combatant.characterId &&
        event.striker.characterId === context.activeCombatant.characterId &&
        checkIsPyroElectroTeam(context) &&
        startKitCooldown(
          context.kitEffectState,
          combatant.characterId,
          CONSTELLATION_1_ICD_ID,
          CONSTELLATION_1_ICD_SECONDS,
        )
      )
        gainPartyMemberEnergy(context.party, context.activeCombatant, CONSTELLATION_1_ENERGY);
      if (checkHasKitStatus(context.kitEffectState.effects, combatant.characterId, OVERCHARGED_BALL_STATUS_ID)) return;
      addKitStatus(context.kitEffectState, combatant.characterId, {
        id: OVERCHARGED_BALL_STATUS_ID,
        secondsRemaining: Number.POSITIVE_INFINITY,
      });
    },
    skillHolds: [
      {
        hits: hold.action.hits.map(() => ({ onStrike: onHoldStrike })),
        onStart: waiveHoldCooldown,
        variant: {
          checkIsActive: ({ activeCombatant: combatant, kitEffectState }) =>
            checkHasKitStatus(kitEffectState.effects, combatant.characterId, OVERCHARGED_BALL_STATUS_ID),
          hits: (hold.variant?.action.hits ?? []).map(() => ({ onStrike: onHoldStrike })),
          // The Overcharged Ball's hold spends the ball as it starts, so the next hold is a plain one again, and from
          // Ascension 4 the ball's firing gives the Pyro and Electro members their ATK. Constellation 4 waives its
          // Cooldown As it does a plain hold's
          onStart: (context) => {
            removeKitEffects(
              context.kitEffectState,
              (effect) => effect.kind === KitEffectKind.Status && effect.id === OVERCHARGED_BALL_STATUS_ID,
            );
            // Vertical Force Coordination, from Ascension 4, gives the Pyro and Electro members of the party 1% ATK for
            // Every 1,000 of Chevreuse's Max HP, up to 40%, for 30 seconds when the Overcharged Ball is fired,
            // As gcsim (MIT) chevreuse/asc.go does
            // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/chevreuse/asc.go
            if (context.activeCombatant.ascension >= ASCENSION_4) grantVerticalForce(context);
            waiveHoldCooldown(context);
          },
        },
      },
    ],
  };
};
