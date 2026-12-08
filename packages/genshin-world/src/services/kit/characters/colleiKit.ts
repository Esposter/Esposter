import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitHitbox } from "#src/models/kit/KitHitbox";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import {
  CONSTELLATION_1,
  CONSTELLATION_4,
  CONSTELLATION_6,
  STRIKE_TARGETING_AREA,
  UNBOUNDED_FIELD_RADIUS,
} from "#src/services/kit/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";
import { takeOne } from "@esposter/shared";

export const COLLEI_CHARACTER_ID = 10_000_067;
const OFF_FIELD_ENERGY_RECHARGE = 0.2;
const TRUMP_CARD_KITTY_ELEMENTAL_MASTERY = 60;
const TRUMP_CARD_KITTY_BUFF_SECONDS = 12;
const MINIATURE_CUILEIN_ANBAR_MULTIPLIER = 2;
const MINIATURE_CUILEIN_ANBAR_RADIUS = 4;
// The 22 frames from the Floral Brush's hit to the miniature's, as gcsim (MIT, v2.47.2) collei/cons.go's c6 queues them
const MINIATURE_CUILEIN_ANBAR_DELAY_SECONDS = 22 / KIT_FRAMES_PER_SECOND;
// Collei's behaviour: Trump-Card Kitty's leap, a field cast where the kitty was cast, which lands each leap's hit from
// There for the kitty's seconds past its explosion. Her passives are not built yet: Sprout and The
// Zone's extension wait on a reaction a party member's hit causes
// Constellation 2 needs the Ascension talent Floral Sidewinder, which is not built. Constellation 6's miniature
// Cuilein-Anbar is built on the first enemy each Floral Brush hits
export const createColleiKitBehaviour = ({ kit, readHit, readSeconds }: KitRecordReader): KitBehaviour => {
  const explosionHitmarkSeconds = takeOne(kit.elementalBurst.hits).hitmarkSeconds;
  const leap = readHit("leap");
  const leapFirstTickSeconds = readSeconds("leapFirstTick");
  const leapTickIntervalSeconds = readSeconds("leapTickInterval");
  const trumpCardKittySeconds = readSeconds("trumpCardKitty");
  const miniatureCuileinAnbarHit: KitHit = {
    element: Element.Dendro,
    gauge: 1,
    hitArea: { ...STRIKE_TARGETING_AREA, radius: MINIATURE_CUILEIN_ANBAR_RADIUS },
    hitmarkSeconds: 0,
    poiseDamage: 0,
    talentMultiplier: MINIATURE_CUILEIN_ANBAR_MULTIPLIER,
  };
  const miniatureCuileinAnbarHitbox: KitHitbox = {
    offset: { x: 0, z: 0 },
    shape: { kind: "circle", radius: MINIATURE_CUILEIN_ANBAR_RADIUS },
  };
  // Whether the Floral Brush being cast has already summoned its miniature Cuilein-Anbar, which each Brush gives once
  let miniatureCuileinAnbarSummoned = false;
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body: { facing, height, position }, kitEffectState, party }) => {
        // Constellation 4, Gift of the Woods: Trump-Card Kitty raises the Elemental Mastery of each other deployed
        // Member by 60 for 12 seconds, as the wiki's constellation page gives it
        if (combatant.constellationCount >= CONSTELLATION_4)
          for (const characterId of getDeployedCharacterIds(party))
            if (characterId !== combatant.characterId)
              buffKitMember(kitEffectState, characterId, {
                amount: TRUMP_CARD_KITTY_ELEMENTAL_MASTERY,
                attribute: Attribute.ElementalMastery,
                secondsRemaining: TRUMP_CARD_KITTY_BUFF_SECONDS,
              });
        // The leap's field ticks from the kitty's first leap while its status lasts, and each tick's hit is cast where
        // The Kitty was cast, so it lands from there whatever the body does after
        const field = castKitField(kitEffectState, combatant.characterId, position, {
          nextTickSeconds: leapFirstTickSeconds,
          onTick: ({ kitEffectState: tickEffectState }) => {
            castKitSummon(tickEffectState, { facing, height, position: field.centre }, combatant, [leap], {
              attackTag: AttackTag.ElementalBurst,
            });
          },
          radius: UNBOUNDED_FIELD_RADIUS,
          secondsRemaining: explosionHitmarkSeconds + trumpCardKittySeconds,
          tickIntervalSeconds: leapTickIntervalSeconds,
        });
      },
    },
    // Constellation 1's Energy Recharge reads whether Collei is on the field from the deployed team's flags
    getPassiveBonuses: (combatant, _healthShare, deployedCombatants) => {
      const self = deployedCombatants.find(({ characterId }) => characterId === combatant.characterId);
      // Constellation 1: off the field, Collei gains 20% Energy Recharge, as gcsim (MIT) collei/cons.go's c1 gives it
      return combatant.constellationCount >= CONSTELLATION_1 && self !== undefined && !self.isOnField
        ? [{ amount: OFF_FIELD_ENERGY_RECHARGE, attribute: Attribute.EnergyRecharge }]
        : [];
    },
    skill: {
      hits: kit.elementalSkill.hits.map(() => ({
        // Constellation 6, Forest of Falling Arrows: the first enemy a Floral Brush hits gets a miniature
        // Cuilein-Anbar's hit 22 frames later, once for each Brush, as gcsim (MIT, v2.47.2) collei/cons.go gives it
        // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/collei/cons.go
        onStrike: ({ kitEffectState }, { combatant }, enemy) => {
          if (combatant.constellationCount < CONSTELLATION_6 || miniatureCuileinAnbarSummoned) return;
          miniatureCuileinAnbarSummoned = true;
          scheduleKitTask(
            kitEffectState,
            combatant.characterId,
            MINIATURE_CUILEIN_ANBAR_DELAY_SECONDS,
            (tickContext) => {
              queueKitPassiveHit(tickContext, combatant, miniatureCuileinAnbarHit, enemy, miniatureCuileinAnbarHitbox);
            },
          );
        },
      })),
      onStart: () => {
        miniatureCuileinAnbarSummoned = false;
      },
    },
  };
};
