import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AuraType } from "#src/models/combat/AuraType";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createEmilieKitBehaviour, EMILIE_CHARACTER_ID } from "#src/services/kit/characters/emilieKit";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const EMILIE_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, EMILIE_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

// An enemy Burning, as a strike of Emilie's reads it
const createBurningEnemy = () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  enemy.elementalState.auraTypeAuraMap.set(AuraType.Burning, { decayRate: 0, gauge: 1, isImmutable: false });
  return enemy;
};

// Emilie at the ascension and constellations given, with her total attributes summed from the attribute values given
const createEmilieCombatant = (
  ascension: number,
  attributeValues: Parameters<typeof computeCharacterAttributes>[0],
  constellationCount = 0,
): Combatant =>
  createKitCombatant(EMILIE_CHARACTER_ID, EMILIE_KIT, {
    ascension,
    attributes: computeCharacterAttributes(attributeValues),
    constellationCount,
    level: 90,
  });

describe(createEmilieKitBehaviour, () => {
  const ATTACK = 2000;
  const KIT_BODY = createKitBody({ x: 0, z: 0 });

  // The DMG Bonus a normal attack of hers takes on a Burning enemy at the ascension
  const getBurningStrikeBonus = (ascension: number): number | undefined => {
    const combatant = createEmilieCombatant(ascension, [{ attribute: Attribute.Attack, value: ATTACK }]);
    return EMILIE_KIT.getStrikeDamageBonus?.(
      { body: KIT_BODY, combatant, hit: takeOne(takeOne(EMILIE_KIT.normalAttacks).hits) },
      createBurningEnemy(),
      createParty([EMILIE_CHARACTER_ID]),
      [],
    );
  };

  test("reads each talent multiplier, cooldown and cost from her proud skill groups, to four decimal places", () => {
    expect.hasAssertions();

    const multipliers = [
      ...EMILIE_KIT.normalAttacks.map(({ hits }) => hits[0]?.talentMultiplier),
      EMILIE_KIT.chargedAttack.hits[0]?.talentMultiplier,
      EMILIE_KIT.plungeCollision.talentMultiplier,
      EMILIE_KIT.lowPlunge.hits[0]?.talentMultiplier,
      EMILIE_KIT.highPlunge.hits[0]?.talentMultiplier,
      EMILIE_KIT.elementalSkill.hits[0]?.talentMultiplier,
      EMILIE_KIT.elementalSkill.hits[1]?.talentMultiplier,
    ];
    const expectedMultipliers = [0.4856, 0.449, 0.593, 0.751, 0.9133, 0.6393, 1.2784, 1.5968, 0.4708, 0.3852];

    expect(multipliers).toStrictEqual(
      expectedMultipliers.map((expectedMultiplier) => expect.closeTo(expectedMultiplier, 4)),
    );
    expect([
      EMILIE_KIT.chargedAttackStamina,
      EMILIE_KIT.skillCooldownSeconds,
      EMILIE_KIT.burstCooldownSeconds,
      EMILIE_KIT.burstEnergyCost,
    ]).toStrictEqual([25, 14, 13.5, 50]);
  });

  test.each([
    [1, undefined],
    [
      2,
      {
        damageTakenBonus: 0,
        id: "emilie-constellation-2",
        resistanceReduction: { [Element.Dendro]: 0.3 },
        secondsRemaining: 10,
      },
    ],
  ])(
    "at %i constellations, a skill hit cuts an enemy's Dendro RES as Constellation 2 does: %j",
    (constellationCount, enemyStatus) => {
      expect.hasAssertions();

      const combatant = createEmilieCombatant(
        0,
        [{ attribute: Attribute.BaseHealth, value: 10_000 }],
        constellationCount,
      );

      expect(
        EMILIE_KIT.elementalSkill.hits.map((hit) => hit.enemyStatus?.(combatant, combatant.attributes.maxHealth)),
      ).toStrictEqual([enemyStatus, enemyStatus]);
    },
  );

  test("the Ascension 4 passive, Rectification, takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(getBurningStrikeBonus(4)).toBeCloseTo(0.3, 5);
  });

  test("the Ascension 4 passive, Rectification, does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(getBurningStrikeBonus(3)).toBe(0);
  });
});
