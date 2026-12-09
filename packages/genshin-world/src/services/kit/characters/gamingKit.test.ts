import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { createGamingKitBehaviour, GAMING_CHARACTER_ID } from "#src/services/kit/characters/gamingKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const GAMING_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, GAMING_CHARACTER_ID);
const createGamingCombatant = (constellationCount: number): Combatant =>
  createKitCombatant(GAMING_CHARACTER_ID, GAMING_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    constellationCount,
    level: 90,
    weaponType: WeaponType.Claymore,
  });

// Gaming hears his own healing land with the given share of it overflowing, and the kit's state after it
const reportHealing = (combatant: Combatant, overflowHealthShare: number): KitEffectState => {
  const kitEffectState: KitEffectState = { effects: [] };
  GAMING_KIT.onKitEvent?.(
    {
      bondOfLifeShare: 0,
      characterId: GAMING_CHARACTER_ID,
      healthShare: 0.1,
      healthShareBefore: 0.5,
      isFallRefused: false,
      kind: KitEventKind.HealthChanged,
      overflowHealthShare,
    },
    createKitTestContext(combatant, { kitEffectState }),
    combatant,
  );

  return kitEffectState;
};

// The passive bonuses a combatant of the ascension and the HP share reads from Gaming's kit
const getPassiveBonuses = (ascension: number, healthShare: number) =>
  GAMING_KIT.getPassiveBonuses?.(
    {
      ascension,
      attributes: computeCharacterAttributes([]),
      characterId: GAMING_CHARACTER_ID,
      constellationCount: 0,
      elementalResonances: [],
      kit: GAMING_KIT,
      level: 90,
    },
    healthShare,
    [],
    [],
  );

describe(createGamingKitBehaviour, () => {
  test("reads each talent multiplier from its proud skill groups, to the wiki's two decimal places", () => {
    expect.hasAssertions();

    const multipliers = [
      ...GAMING_KIT.normalAttacks.map((action) => takeOne(action.hits).talentMultiplier),
      takeOne(GAMING_KIT.chargedAttack.hits).talentMultiplier,
      GAMING_KIT.plungeCollision.talentMultiplier,
      takeOne(GAMING_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(GAMING_KIT.highPlunge.hits).talentMultiplier,
      takeOne(GAMING_KIT.elementalBurst.hits).talentMultiplier,
    ];
    const expectedMultipliers = [0.8386, 0.7904, 1.0665, 1.2795, 1.1309, 0.6415, 1.2826, 1.6021, 3.704];

    expect(multipliers).toStrictEqual(
      expectedMultipliers.map((expectedMultiplier) => expect.closeTo(expectedMultiplier, 2)),
    );
  });

  test("reads the skill's cooldown, the burst's cooldown and energy cost, and the charged attack's stamina from their groups", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: GAMING_KIT.burstCooldownSeconds,
      burstEnergyCost: GAMING_KIT.burstEnergyCost,
      chargedAttackStamina: GAMING_KIT.chargedAttackStamina,
      skillCooldownSeconds: GAMING_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 15,
      burstEnergyCost: 60,
      chargedAttackStamina: 40,
      skillCooldownSeconds: 6,
    });
  });

  test("strikes its four normal attacks at their hitmarks, and its burst's one hit lands at a second", () => {
    expect.hasAssertions();
    expect(
      GAMING_KIT.normalAttacks.map((action) => Math.round(takeOne(action.hits).hitmarkSeconds * KIT_FRAMES_PER_SECOND)),
    ).toStrictEqual([25, 18, 34, 48]);
    expect(GAMING_KIT.elementalBurst.hits.map((hit) => hit.hitmarkSeconds)).toStrictEqual([1]);
  });

  test("lands the collision six frames before the low plunge's hitmark, with the plunges' poise", () => {
    expect.hasAssertions();
    expect({
      collisionFrames: Math.round(GAMING_KIT.plungeCollision.hitmarkSeconds * KIT_FRAMES_PER_SECOND),
      high: {
        hitmarkFrames: Math.round(takeOne(GAMING_KIT.highPlunge.hits).hitmarkSeconds * KIT_FRAMES_PER_SECOND),
        poiseDamage: takeOne(GAMING_KIT.highPlunge.hits).poiseDamage,
      },
      low: {
        hitmarkFrames: Math.round(takeOne(GAMING_KIT.lowPlunge.hits).hitmarkSeconds * KIT_FRAMES_PER_SECOND),
        poiseDamage: takeOne(GAMING_KIT.lowPlunge.hits).poiseDamage,
      },
    }).toStrictEqual({
      collisionFrames: 37,
      high: { hitmarkFrames: 46, poiseDamage: 200 },
      low: { hitmarkFrames: 43, poiseDamage: 150 },
    });
  });

  test("the Ascension 4 passive, Air of Prosperity, takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(getPassiveBonuses(4, 0.4)).toStrictEqual([{ amount: 0.2, attribute: Attribute.IncomingHealingBonus }]);
  });

  test("the Ascension 4 passive, Air of Prosperity, does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(getPassiveBonuses(3, 0.4)).toStrictEqual([]);
  });

  test("constellation 2 raises the ATK for five seconds when healing overflows", () => {
    expect.hasAssertions();

    expect(
      reportHealing(createGamingCombatant(2), 0.1).effects.find(
        (effect) => effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.AttackPercent,
      ),
    ).toStrictEqual({
      amount: 0.2,
      attribute: Attribute.AttackPercent,
      characterId: GAMING_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 5,
    });
  });

  test("an inactive constellation changes nothing", () => {
    expect.hasAssertions();

    expect(reportHealing(createGamingCombatant(1), 0.1).effects).toStrictEqual([]);
  });
});
