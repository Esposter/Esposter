import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";
import type { Party } from "#src/models/party/Party";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { castKitAction } from "#src/services/kit/castKitAction.test";
import { CLORINDE_CHARACTER_ID, createClorindeKitBehaviour } from "#src/services/kit/characters/clorindeKit";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const CLORINDE_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, CLORINDE_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

const createClorindeCombatant = (constellationCount: number): Combatant => ({
  ascension: 0,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: CLORINDE_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: CLORINDE_KIT,
  level: 90,
  weaponType: WeaponType.Sword,
});

// A party with Clorinde on it, her Bond of Life share and her HP share set
const createClorindeParty = (bondOfLifeShare: number, healthShare = 1): Party => {
  const party = createParty([CLORINDE_CHARACTER_ID]);
  const partyMember = getPartyMember(party, CLORINDE_CHARACTER_ID);
  partyMember.bondOfLifeShare = bondOfLifeShare;
  partyMember.healthShare = healthShare;
  return party;
};

// Hunter's Vigil's press starts Night Vigil, with the given effects beside it, then the stance action that `pickAction`
// Gives is started in `party`, and the Summons that action cast are returned
const castNightVigilAction = (
  party: Party,
  pickAction: (stance: Combatant) => KitAction | undefined,
  effects: KitEffect[] = [],
): KitSummon[] => {
  const kitEffectState = castKitAction(CLORINDE_KIT.elementalSkill, createClorindeCombatant(0));
  kitEffectState.effects.push(...effects);
  const stance = findKitStance(kitEffectState.effects, CLORINDE_CHARACTER_ID)?.combatant;
  if (stance === undefined) return [];
  pickAction(stance)?.onStart?.(createKitTestContext(stance, { kitEffectState, party }));
  return kitEffectState.effects.filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon);
};

describe(createClorindeKitBehaviour, () => {
  test("constellation 6 buffs CRIT Rate and CRIT DMG for 12 seconds when hunter's vigil is used", () => {
    expect.hasAssertions();

    const kitEffectState = castKitAction(CLORINDE_KIT.elementalSkill, createClorindeCombatant(6));

    expect(
      kitEffectState.effects.find(
        (effect) => effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.CriticalRate,
      ),
    ).toStrictEqual({
      amount: 0.1,
      attribute: Attribute.CriticalRate,
      characterId: CLORINDE_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 12,
    });
    expect(
      kitEffectState.effects.find(
        (effect) => effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.CriticalDamage,
      ),
    ).toStrictEqual({
      amount: 0.7,
      attribute: Attribute.CriticalDamage,
      characterId: CLORINDE_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 12,
    });
  });

  test("an inactive constellation gives no buff", () => {
    expect.hasAssertions();

    const kitEffectState = castKitAction(CLORINDE_KIT.elementalSkill, createClorindeCombatant(5));

    expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff)).toHaveLength(0);
  });

  test("reads the burst's cooldown and cost, the charged attack's stamina and the strikes' multipliers from her proud skill groups", () => {
    expect.hasAssertions();

    expect({
      burstCooldownSeconds: CLORINDE_KIT.burstCooldownSeconds,
      burstEnergyCost: CLORINDE_KIT.burstEnergyCost,
      chargedAttackStamina: CLORINDE_KIT.chargedAttackStamina,
      fifthStrike: takeOne(takeOne(CLORINDE_KIT.normalAttacks, 4).hits).talentMultiplier,
      multipliers: CLORINDE_KIT.normalAttacks.slice(0, 2).map(({ hits }) => takeOne(hits).talentMultiplier),
    }).toStrictEqual({
      burstCooldownSeconds: 15,
      burstEnergyCost: 60,
      chargedAttackStamina: 20,
      fifthStrike: expect.closeTo(0.9001, 3),
      multipliers: [expect.closeTo(0.5406, 3), expect.closeTo(0.5163, 3)],
    });
  });

  test("lightfall strikes five times, the last at 121 frames", () => {
    expect.hasAssertions();

    expect({
      hitCount: CLORINDE_KIT.elementalBurst.hits.length,
      lastHitmarkSeconds: CLORINDE_KIT.elementalBurst.hits.at(-1)?.hitmarkSeconds,
    }).toStrictEqual({ hitCount: 5, lastHitmarkSeconds: 121 / 60 });
  });

  test("hunter's vigil's press starts night vigil for its table's 7.5 seconds, which a swap ends", () => {
    expect.hasAssertions();

    const kitEffectState = castKitAction(CLORINDE_KIT.elementalSkill, createClorindeCombatant(0));

    const stance = findKitStance(kitEffectState.effects, CLORINDE_CHARACTER_ID);

    expect(stance?.isEndedOnSwap).toBe(true);
    expect(stance?.secondsRemaining).toBe(7.5);
  });

  test("swift hunt's second step casts its piercing shot below 100% bond of life share, and its normal shot at 100%", () => {
    expect.hasAssertions();

    expect(
      castNightVigilAction(createClorindeParty(0.5), (stance) => stance.kit.normalAttacks.at(1)).flatMap(({ hits }) =>
        hits.map(({ hitArea }) => hitArea.radius),
      ),
    ).toStrictEqual([14]);
    expect(
      castNightVigilAction(createClorindeParty(1), (stance) => stance.kit.normalAttacks.at(1)).flatMap(({ hits }) =>
        hits.map(({ hitArea }) => hitArea.radius),
      ),
    ).toStrictEqual([15.6]);
  });

  test("impale the night casts its three-hit variant at 100% bond of life share, and one hit below it", () => {
    expect.hasAssertions();

    expect(
      castNightVigilAction(createClorindeParty(1), (stance) => stance.kit.elementalSkill).flatMap(({ hits }) => hits),
    ).toHaveLength(3);
    expect(
      castNightVigilAction(createClorindeParty(0.5), (stance) => stance.kit.elementalSkill).flatMap(({ hits }) => hits),
    ).toHaveLength(1);
  });

  test("impale the night clears the bond of life a low share carries, and heals her by the rest of its healing", () => {
    expect.hasAssertions();

    const party = createClorindeParty(0.5, 0.5);

    castNightVigilAction(party, (stance) => stance.kit.elementalSkill);

    const partyMember = getPartyMember(party, CLORINDE_CHARACTER_ID);

    expect(partyMember.bondOfLifeShare).toBe(0);
    expect(partyMember.healthShare).toBeGreaterThan(0.5);
  });

  test("impale the night heals her by nothing at no bond of life share", () => {
    expect.hasAssertions();

    const party = createClorindeParty(0, 0.5);

    castNightVigilAction(party, (stance) => stance.kit.elementalSkill);

    expect(getPartyMember(party, CLORINDE_CHARACTER_ID).healthShare).toBe(0.5);
  });

  test("impale the night's bond of life heal restores the same share of her max HP as her Max HP buff raises it", () => {
    expect.hasAssertions();

    const healthBuff: KitEffect = {
      amount: 0.2,
      attribute: Attribute.HealthPercent,
      characterId: CLORINDE_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 10,
    };
    const unbuffed = createClorindeParty(0.5, 0.1);
    const buffed = createClorindeParty(0.5, 0.1);

    castNightVigilAction(unbuffed, (stance) => stance.kit.elementalSkill);
    castNightVigilAction(buffed, (stance) => stance.kit.elementalSkill, [healthBuff]);

    expect(getPartyMember(buffed, CLORINDE_CHARACTER_ID).healthShare).toBeCloseTo(
      getPartyMember(unbuffed, CLORINDE_CHARACTER_ID).healthShare,
    );
  });
});

describe("constellation 4's burst bonus", () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

  test("adds 2 DMG Bonus for each share of Bond of Life she holds to her burst, up to 200%", () => {
    expect.hasAssertions();

    expect(
      CLORINDE_KIT.getStrikeDamageBonus?.(
        createKitStrike(createClorindeCombatant(4), AttackTag.ElementalBurst),
        enemy,
        createClorindeParty(0.25),
        [],
      ),
    ).toBeCloseTo(0.5);
    expect(
      CLORINDE_KIT.getStrikeDamageBonus?.(
        createKitStrike(createClorindeCombatant(4), AttackTag.ElementalBurst),
        enemy,
        createClorindeParty(1.5),
        [],
      ),
    ).toBeCloseTo(2);
  });

  test("adds nothing below constellation 4 or to a normal attack", () => {
    expect.hasAssertions();

    const party = createClorindeParty(1);

    expect(
      CLORINDE_KIT.getStrikeDamageBonus?.(
        createKitStrike(createClorindeCombatant(3), AttackTag.ElementalBurst),
        enemy,
        party,
        [],
      ),
    ).toBe(0);
    expect(
      CLORINDE_KIT.getStrikeDamageBonus?.(
        createKitStrike(createClorindeCombatant(4), AttackTag.NormalAttack),
        enemy,
        party,
        [],
      ),
    ).toBe(0);
  });
});
