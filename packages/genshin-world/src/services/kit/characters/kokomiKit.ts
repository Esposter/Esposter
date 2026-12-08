import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitHitBehaviour } from "#src/models/kit/KitHitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { SKILL_DURATION_SECONDS } from "#src/services/kit/characters/kokomi/constants";
import { getPassiveBonuses } from "#src/services/kit/characters/kokomi/getPassiveBonuses";
import { refreshBakeKurage } from "#src/services/kit/characters/kokomi/refreshBakeKurage";
import { checkIsNormalOrChargedAttack } from "#src/services/kit/checkIsNormalOrChargedAttack";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_4,
  CONSTELLATION_6,
} from "#src/services/kit/constants";
import { createAheadBody } from "#src/services/kit/createAheadBody";
import { createMaxHealthScaledBonus } from "#src/services/kit/createMaxHealthScaledBonus";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

// Bake-Kurage's circle, whose centre lies 3 metres ahead of Kokomi, as gcsim (MIT) kokomi/skill.go gives it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kokomi/skill.go
const SKILL_CENTRE_METRES = 3;
const SKILL_RADIUS = 6;
const CONSTELLATION_4_NORMAL_ATTACK_SPEED_BONUS = 0.1;
// Measured: gcsim (MIT) kokomi/cons.go, Constellation 4's energy: while she dons the garment, each normal attack that
// Hits an opponent restores 0.8 energy to her, once every 0.2 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kokomi/cons.go
const CONSTELLATION_4_ENERGY = 0.8;
const CONSTELLATION_4_ENERGY_SECONDS = 0.2;
const CONSTELLATION_4_ENERGY_STATUS_ID = "kokomi-c4-energy";
// Measured: gcsim (MIT) kokomi/burst.go, Ceremonial Garment lasts ten seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kokomi/burst.go
const GARMENT_SECONDS = 10;
const SONG_OF_PEARLS_HEALING_BONUS_SHARE = 0.15;
const CONSTELLATION_6_HEALTH_SHARE = 0.8;
const CONSTELLATION_6_HYDRO_DAMAGE_BONUS = 0.4;
const CONSTELLATION_6_SECONDS = 4;
const CONSTELLATION_6_STATUS_ID = "kokomi-c6-hydro";
// Constellation 1, At Water's Edge, as gcsim (MIT) kokomi/cons.go gives it: the garment's final normal attack adds a
// Hydro hit of 30% of her Max HP, which is no normal attack DMG, in a circle of 1.2 metres about her
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kokomi/cons.go
const CONSTELLATION_1_HYDRO_HIT_MAX_HEALTH_SHARE = 0.3;
const CONSTELLATION_1_HYDRO_HIT_RADIUS = 1.2;
// Constellation 4's energy, given to the striker by each garment normal attack that hits, once every 0.2 seconds
const giveGarmentNormalAttackEnergy = ({ kitEffectState, party }: KitContext, { combatant }: KitStrike): void => {
  if (combatant.constellationCount < CONSTELLATION_4) return;
  if (
    !startKitCooldown(
      kitEffectState,
      combatant.characterId,
      CONSTELLATION_4_ENERGY_STATUS_ID,
      CONSTELLATION_4_ENERGY_SECONDS,
    )
  )
    return;
  gainPartyMemberEnergy(party, combatant, CONSTELLATION_4_ENERGY);
};
// The Hydro hit Constellation 1 adds after the garment's final normal attack, as it is dealt by the attack's hit
const createAtWaterEdgeHit = (hit: KitHit): KitHit => ({
  additiveBaseDamageBonus: createMaxHealthScaledBonus(CONSTELLATION_1_HYDRO_HIT_MAX_HEALTH_SHARE),
  element: Element.Hydro,
  hitArea: { angle: 2 * Math.PI, height: hit.hitArea.height, radius: CONSTELLATION_1_HYDRO_HIT_RADIUS },
  hitmarkSeconds: hit.hitmarkSeconds,
  poiseDamage: 0,
  talentMultiplier: 0,
});
// A garment attack's hit adds its share of her Max HP to its damage, and from Ascension 4 Song of Pearls' share of her
// Healing Bonus of her Max HP as well. Its heal is rolled every time, whether or not she holds a shield, as gcsim's
// Heal on each normal and charged attack is
const createGarmentAttackHit = (maxHealthShare: number): KitHitBehaviour => {
  const addMaxHealthShare = createMaxHealthScaledBonus(maxHealthShare);
  return {
    // Measured: gcsim (MIT) kokomi/asc.go, Song of Pearls adds 15% of her Healing Bonus, of her Max HP, to each garment
    // Normal and Charged Attack, from Ascension 4
    // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kokomi/asc.go
    additiveBaseDamageBonus: (striker) =>
      addMaxHealthShare(striker) +
      (striker.ascension < ASCENSION_4
        ? 0
        : SONG_OF_PEARLS_HEALING_BONUS_SHARE *
          striker.attributes.attributeTotalMap[Attribute.HealingBonus] *
          striker.attributes.maxHealth),
    healPartyChance: () => 1,
  };
};

export const KOKOMI_CHARACTER_ID = 10_000_054;
// Kokomi's behaviour: Bake-Kurage casts its ripples and its heal where she stands. Nereid's Ascension robes her in the
// Ceremonial Garment, a stance of her own that replaces her normal attacks, charged attack and Bake-Kurage while it
// Lasts, each of whose attacks adds a share of her Max HP to its damage, and whose normal and charged attacks heal the
// Party. Her passives are built: Flawless Strategy, Tamakushi Casket and Song of Pearls, which adds to the garment's
// Attacks from Ascension 4
// Constellation 1's Hydro hit after the garment's final combo attack is built, as the attack's extra hit
// Constellation 2 needs her healing bonus to characters at low HP, which her heals do not read
// Constellation 4's energy is built, from each garment normal attack that hits, on a 0.2-second cooldown
// Constellation 6's Hydro DMG Bonus is built, from her Normal and Charged Attacks' heals on a member at 80% or more HP
export const createKokomiKitBehaviour = ({
  kit,
  readHits,
  readParameter,
  readSeconds,
  readStance,
}: KitRecordReader): KitBehaviour => {
  const bakeKurageFirstTickSeconds = readSeconds("skillFirstTick");
  const bakeKurageTickIntervalSeconds = readSeconds("skillTickInterval");
  const bakeKurageHealShare = readParameter("bakeKurageHealMaxHealthShare");
  const bakeKurageFlatHeal = readParameter("bakeKurageFlatHeal");
  const bakeKurageRipples = readHits("bakeKurageRipples");
  // In the garment, Bake-Kurage's ripples add a share of her Max HP to their damage as well
  const garmentBakeKurageRipples = readHits("bakeKurageRipples", {
    additiveBaseDamageBonus: createMaxHealthScaledBonus(readParameter("garmentSkillMaxHealthBonus")),
  });
  // Bake-Kurage is a summon of its ripples where Kokomi casts it, and a field of its heal over the circle they reach,
  // Which heals the active character from the cast's Max HP while it stands in the circle
  const createBakeKurage = (ripples: KitHit[]): KitActionBehaviour => ({
    onStart: ({ activeCombatant: combatant, body, characterIdCombatantMap, kitEffectState, party }) => {
      const maxHealth = getKitMaxHealth(combatant, kitEffectState.effects, party, characterIdCombatantMap);
      castKitSummon(kitEffectState, body, combatant, ripples, {
        attackTag: AttackTag.ElementalSkill,
        secondsRemaining: SKILL_DURATION_SECONDS,
      });
      const centre = createAheadBody(body, SKILL_CENTRE_METRES).position;
      castKitField(kitEffectState, combatant.characterId, centre, {
        nextTickSeconds: bakeKurageFirstTickSeconds,
        onTick: (tick) => {
          changeKitMemberHealth(
            tick,
            combatant,
            tick.activeCombatant.characterId,
            bakeKurageHealShare * maxHealth + bakeKurageFlatHeal,
          );
        },
        radius: SKILL_RADIUS,
        secondsRemaining: SKILL_DURATION_SECONDS,
        tickIntervalSeconds: bakeKurageTickIntervalSeconds,
      });
    },
  });
  const garmentNormalAttack = {
    hits: [
      {
        ...createGarmentAttackHit(readParameter("garmentNormalAttackMaxHealthBonus")),
        onStrike: giveGarmentNormalAttackEnergy,
      },
    ],
  };
  // The garment's normal attacks are Normal Attack DMG and its charged attack Charged Attack DMG, gcsim's
  // AttackTagNormal in kokomi/attack.go and AttackTagExtra in kokomi/charge.go; its Bake-Kurage is Elemental Skill DMG
  // In skill.go
  const ceremonialGarment = readStance("ceremonialGarment", {
    chargedAttack: { hits: [createGarmentAttackHit(readParameter("garmentChargedAttackMaxHealthBonus"))] },
    normalAttacks: kit.normalAttacks.map(() => garmentNormalAttack),
    skill: createBakeKurage(garmentBakeKurageRipples),
  });
  return {
    // Nereid's Ascension robes Kokomi in the garment as it is cast, and from Ascension 1 refreshes her Bake-Kurage
    burst: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        if (combatant.ascension >= ASCENSION_1) refreshBakeKurage(kitEffectState.effects, combatant.characterId);
        enterKitStance(kitEffectState, combatant, ceremonialGarment, GARMENT_SECONDS, { isEndedOnSwap: true });
      },
    },
    // Constellation 1: the garment's final normal attack adds its Hydro hit
    getNormalAttackExtraHit: ({ activeCombatant, kitEffectState }, hit, chainIndex) =>
      activeCombatant.constellationCount >= CONSTELLATION_1 &&
      findKitStance(kitEffectState.effects, activeCombatant.characterId) !== undefined &&
      chainIndex === kit.normalAttacks.length - 1
        ? createAtWaterEdgeHit(hit)
        : undefined,
    // Constellation 4, The Moon Overlooks the Waters: her Normal Attack SPD is raised while she dons the garment
    getNormalAttackSpeedBonus: ({ activeCombatant, kitEffectState }) =>
      activeCombatant.constellationCount >= CONSTELLATION_4 &&
      findKitStance(kitEffectState.effects, activeCombatant.characterId)
        ? CONSTELLATION_4_NORMAL_ATTACK_SPEED_BONUS
        : 0,
    getPassiveBonuses,
    // Constellation 6's Hydro DMG Bonus, on her own Hydro strikes while it lasts
    getStrikeDamageBonus: ({ combatant, hit }, _enemy, _party, effects) =>
      checkIsKitStatusActive(effects, combatant.characterId, CONSTELLATION_6_STATUS_ID) &&
      (hit.element ?? combatant.element) === Element.Hydro
        ? CONSTELLATION_6_HYDRO_DAMAGE_BONUS
        : 0,
    // Constellation 6: a Normal or Charged Attack's heal of hers on a member at 80% or more HP gives her the Hydro DMG
    // Bonus
    onKitEvent: (event, { kitEffectState }, combatant) => {
      // Constellation 6's Hydro DMG Bonus, as the wiki's text gives it: a Normal or Charged
      // Attack's heal on a member at 80% Or more HP, including one at maximum HP, gives Kokomi 40% Hydro
      // DMG for four seconds. The wiki decides where gcsim
      // Differs, and gcsim's kokomi/cons.go starts the bonus from her burst for 480 frames, which this does not copy
      // https://genshin-impact.fandom.com/wiki/Sangonomiya_Kokomi
      if (
        combatant.constellationCount >= CONSTELLATION_6 &&
        event.kind === KitEventKind.HealthChanged &&
        event.sourceCharacterId === combatant.characterId &&
        checkIsNormalOrChargedAttack(event.attackTag) &&
        event.healthShareBefore >= CONSTELLATION_6_HEALTH_SHARE
      )
        addKitStatus(kitEffectState, combatant.characterId, {
          id: CONSTELLATION_6_STATUS_ID,
          secondsRemaining: CONSTELLATION_6_SECONDS,
        });
    },
    skill: createBakeKurage(bakeKurageRipples),
  };
};
