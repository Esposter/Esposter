import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitHitbox } from "#src/models/kit/KitHitbox";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { toLowHealthBurstHits } from "#src/services/kit/characters/kuki/toLowHealthBurstHits";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_4,
  CONSTELLATION_6,
  LINGER_SECONDS,
  STRIKE_TARGETING_AREA,
} from "#src/services/kit/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { checkHasKitField } from "#src/services/kit/effects/checkHasKitField";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";
import { damagePartyMember } from "#src/services/party/damagePartyMember";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";

// Measured: gcsim (MIT) kuki/skill.go, Grass Ring of Sanctification lasts 3 seconds more from Constellation 2
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/kuki
const RING_CONSTELLATION = 2;
const RING_CONSTELLATION_SECONDS = 3;
// The ring's field id: a second cast restarts the ring it finds, as gcsim keeps one Grass Ring status for her skill
const RING_FIELD_ID = "kuki-grass-ring";
// Measured: gcsim (MIT) kuki/skill.go, Kuki drains 30% of her current HP as she casts, but no further than to 20% of
// Her Max HP. Her HP is a party member's health share, so the drain reads it at the cast's first step
const HP_DRAIN_SHARE = 0.3;
const HP_DRAIN_FLOOR_SHARE = 0.2;
const BREAKING_FREE_HEALTH_SHARE = 0.5;
const BREAKING_FREE_HEALING_BONUS = 0.15;
const ASCENSION_4_HEALING_ELEMENTAL_MASTERY_SHARE = 0.75;
const ASCENSION_4_DAMAGE_ELEMENTAL_MASTERY_SHARE = 0.25;
const INITIAL_HIT_ELEMENTAL_MASTERY_SHARE = 0.25;
// Measured: gcsim (MIT) kuki/burst.go, Constellation 1 widens Gyoei Narukami Kariyama Rite's hits
const BURST_CONSTELLATION = 1;
// Measured: gcsim (MIT) kuki/burst.go, the burst casts twelve hits rather than seven at half her HP or less
const BURST_HALF_HEALTH_SHARE = 0.5;
// Constellation 4, Thundergrass Mark, as gcsim (MIT, v2.47.2) kuki/cons.go gives it: while her ring stands, a normal,
// Charged or plunging hit by the character on the field marks the enemy it strikes, and 5 frames later a circle of
// Radius 2 round that enemy deals Electro DMG of 9.7% of her Max HP. Once every 5 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kuki/cons.go
const THUNDERGRASS_MARK_HEALTH_SHARE = 0.097;
const THUNDERGRASS_MARK_RADIUS = 2;
const THUNDERGRASS_MARK_DELAY_SECONDS = 5 / KIT_FRAMES_PER_SECOND;
const THUNDERGRASS_MARK_ICD_ID = "kuki-c4-icd";
const THUNDERGRASS_MARK_ICD_SECONDS = 5;
const THUNDERGRASS_MARK_ATTACK_TAGS = new Set<AttackTag | undefined>([
  AttackTag.ChargedAttack,
  AttackTag.NormalAttack,
  AttackTag.PlungingAttack,
]);
// Constellation 6, as gcsim (MIT, v2.47.2) kuki/cons.go quotes its text: a lethal hit does not take her down, once
// Every 60 seconds, and her HP falling to 25% or under gives her 150 Elemental Mastery for 15 seconds, once every 60
// Seconds. gcsim gives the two one shared cooldown, but the text gives each its own, so each has its own here
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kuki/cons.go
const CONSTELLATION_6_ICD_SECONDS = 60;
const CONSTELLATION_6_REFUSAL_ICD_ID = "kuki-c6-refusal-icd";
const CONSTELLATION_6_LOW_HEALTH_SHARE = 0.25;
const CONSTELLATION_6_LOW_HEALTH_ICD_ID = "kuki-c6-low-health-icd";
const CONSTELLATION_6_ELEMENTAL_MASTERY = 150;
const CONSTELLATION_6_ELEMENTAL_MASTERY_SECONDS = 15;

export const KUKI_CHARACTER_ID = 10_000_065;
// Breaking Free, Kuki's Ascension 1 passive as its text gives it: Healing Bonus +15% while her HP is at or under 50%
const getPassiveBonuses = (combatant: Combatant, healthShare: number): { amount: number; attribute: Attribute }[] =>
  combatant.ascension < ASCENSION_1 || healthShare > BREAKING_FREE_HEALTH_SHARE
    ? []
    : [{ amount: BREAKING_FREE_HEALING_BONUS, attribute: Attribute.HealingBonus }];
// Kuki's behaviour: Grass Ring of Sanctification's HP drain and its ring with the ring's Ascension 4 bonuses, the
// Initial hit's share of Elemental Mastery, Gyoei Narukami Kariyama Rite's hits and Breaking Free's Healing Bonus.
// Constellations 1, 2, 4 and 6 are built: Thundergrass Mark reads the active character's hits and the ring's field, and
// Constellation 6 reads her own HP at a lethal hit and as it falls to 25%.
export const createKukiKitBehaviour = ({
  readHit,
  readHits,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const ringBaseSeconds = readParameter("ringSeconds");
  const ringMaxHealthHealingShare = readParameter("grassRingMaxHealthHealingShare");
  const ringFlatHealing = readParameter("grassRingFlatHealing");
  const ringStartSeconds = readSeconds("ringStart");
  const ringFirstTickSeconds = readSeconds("ringNextTick");
  const ringTickIntervalSeconds = readSeconds("ringTickInterval");
  // Each tick's DMG lands from a summon, with a share of the striker's Elemental Mastery from Ascension 4
  const ringTickHit = readHit("ringTick", {
    // Measured: gcsim (MIT) kuki/asc.go, from Ascension 4 the ring's healing is raised by 75% of Elemental
    // Mastery and its Tick's DMG by 25% of it, and the initial hit's DMG by 25% of it at every ascension
    additiveBaseDamageBonus: (striker) =>
      striker.ascension >= ASCENSION_4
        ? elementalMasteryMultiplier(striker, ASCENSION_4_DAMAGE_ELEMENTAL_MASTERY_SHARE)
        : 0,
  });
  // The burst's hits, and Constellation 1's wider ones, which her health share at the cast picks as seven or twelve
  const burstHits = readHits("gyoeiNarukamiKariyamaRite");
  const constellationBurstHits = readHits("toCloisterCompassionGyoeiNarukamiKariyamaRite");
  const thundergrassMarkHitbox: KitHitbox = {
    offset: { x: 0, z: 0 },
    shape: { kind: "circle", radius: THUNDERGRASS_MARK_RADIUS },
  };
  const thundergrassMarkHit: KitHit = {
    element: Element.Electro,
    gauge: 1,
    hitArea: { ...STRIKE_TARGETING_AREA, radius: THUNDERGRASS_MARK_RADIUS },
    hitmarkSeconds: 0,
    poiseDamage: 0,
    talentMultiplier: 0,
  };
  // The ring ticks from its first tick each interval. Each tick's heal reads the ring's caster's Max HP, and from
  // Ascension 4 her Elemental Mastery, each with the buffs on her as they stand at that tick
  const castRing = (
    kitEffectState: KitEffectState,
    { facing, height, position }: KitBody,
    combatant: Combatant,
  ): void => {
    const ringSeconds =
      ringBaseSeconds + (combatant.constellationCount >= RING_CONSTELLATION ? RING_CONSTELLATION_SECONDS : 0);
    castKitField(kitEffectState, combatant.characterId, position, {
      id: RING_FIELD_ID,
      nextTickSeconds: ringFirstTickSeconds,
      onTick: (tick) => {
        const ascensionHealing =
          combatant.ascension >= ASCENSION_4
            ? elementalMasteryMultiplier(
                getBuffedCombatant(combatant, tick.kitEffectState.effects, tick.party, tick.characterIdCombatantMap),
                ASCENSION_4_HEALING_ELEMENTAL_MASTERY_SHARE,
              )
            : 0;
        const maxHealth = getKitMaxHealth(
          combatant,
          tick.kitEffectState.effects,
          tick.party,
          tick.characterIdCombatantMap,
        );
        changeKitMemberHealth(
          tick,
          combatant,
          tick.activeCombatant.characterId,
          ringMaxHealthHealingShare * maxHealth + ringFlatHealing + ascensionHealing,
        );
        castKitSummon(tick.kitEffectState, { facing, height, position }, combatant, [ringTickHit], {
          attackTag: AttackTag.ElementalSkill,
        });
      },
      secondsRemaining: ringStartSeconds + ringSeconds + LINGER_SECONDS,
      tickIntervalSeconds: ringTickIntervalSeconds,
    });
  };

  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState, party }) => {
        const hits = combatant.constellationCount >= BURST_CONSTELLATION ? constellationBurstHits : burstHits;
        const { healthShare } = getPartyMember(party, combatant.characterId);
        castKitSummon(
          kitEffectState,
          body,
          combatant,
          healthShare <= BURST_HALF_HEALTH_SHARE ? toLowHealthBurstHits(hits) : hits,
          { attackTag: AttackTag.ElementalBurst },
        );
      },
    },
    getPassiveBonuses,
    // Constellation 4: the active character's normal, charged or plunging hit under the ring marks the enemy it strikes
    // Constellation 6: her HP falling to 25% or under gives her Elemental Mastery, once every 60 seconds
    onKitEvent: (event, context, combatant) => {
      const { activeCombatant, characterIdCombatantMap, kitEffectState, party } = context;
      if (
        event.kind === KitEventKind.DamageTaken &&
        combatant.constellationCount >= CONSTELLATION_4 &&
        checkHasKitField(kitEffectState.effects, combatant.characterId, RING_FIELD_ID) &&
        event.striker.characterId === activeCombatant.characterId &&
        THUNDERGRASS_MARK_ATTACK_TAGS.has(event.attackTag) &&
        startKitCooldown(kitEffectState, combatant.characterId, THUNDERGRASS_MARK_ICD_ID, THUNDERGRASS_MARK_ICD_SECONDS)
      ) {
        const { enemy } = event;
        const thundergrassMark: KitHit = {
          ...thundergrassMarkHit,
          additiveBaseDamageBonus: () =>
            THUNDERGRASS_MARK_HEALTH_SHARE *
            getKitMaxHealth(combatant, kitEffectState.effects, party, characterIdCombatantMap),
        };
        scheduleKitTask(kitEffectState, combatant.characterId, THUNDERGRASS_MARK_DELAY_SECONDS, (tickContext) => {
          queueKitPassiveHit(tickContext, combatant, thundergrassMark, enemy, thundergrassMarkHitbox);
        });
      }
      if (
        event.kind === KitEventKind.HealthChanged &&
        event.characterId === combatant.characterId &&
        combatant.constellationCount >= CONSTELLATION_6 &&
        event.healthShareBefore > CONSTELLATION_6_LOW_HEALTH_SHARE &&
        event.healthShareBefore + event.healthShare <= CONSTELLATION_6_LOW_HEALTH_SHARE &&
        startKitCooldown(
          kitEffectState,
          combatant.characterId,
          CONSTELLATION_6_LOW_HEALTH_ICD_ID,
          CONSTELLATION_6_ICD_SECONDS,
        )
      )
        buffKitMember(kitEffectState, combatant.characterId, {
          amount: CONSTELLATION_6_ELEMENTAL_MASTERY,
          attribute: Attribute.ElementalMastery,
          secondsRemaining: CONSTELLATION_6_ELEMENTAL_MASTERY_SECONDS,
        });
    },
    // Constellation 6: a fall of hers that would take her to none is refused once a minute, leaving her at 1 HP
    refusesFall: (combatant, kitEffectState) =>
      combatant.constellationCount >= CONSTELLATION_6 &&
      startKitCooldown(
        kitEffectState,
        combatant.characterId,
        CONSTELLATION_6_REFUSAL_ICD_ID,
        CONSTELLATION_6_ICD_SECONDS,
      ),
    skill: {
      hits: [
        {
          additiveBaseDamageBonus: (striker) =>
            elementalMasteryMultiplier(striker, INITIAL_HIT_ELEMENTAL_MASTERY_SHARE),
        },
      ],
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        const { characterId } = combatant;
        scheduleKitTask(kitEffectState, characterId, 0, ({ party }) => {
          const { healthShare } = getPartyMember(party, characterId);
          if (healthShare <= HP_DRAIN_FLOOR_SHARE) return;
          damagePartyMember(
            party,
            characterId,
            Math.min(healthShare * HP_DRAIN_SHARE, healthShare - HP_DRAIN_FLOOR_SHARE),
          );
        });
        castRing(kitEffectState, body, combatant);
      },
    },
  };
};
