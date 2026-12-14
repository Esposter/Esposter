import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { Kit } from "#src/models/kit/Kit";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitDendroCore } from "#src/models/kit/KitDendroCore";
import type { Party } from "#src/models/party/Party";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { DendroCoreKind } from "#src/models/kit/DendroCoreKind";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { getTransformativeDamage } from "#src/services/combat/damage/getTransformativeDamage";
import { ENEMY_CAMP_MEMBER, STURDY_HEALTH } from "#src/services/enemy/constants.test";
import { createSturdyEnemy } from "#src/services/enemy/createSturdyEnemy.test";
import { getEnemyKind } from "#src/services/enemy/getEnemyKind";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { burstKitDendroCores } from "#src/services/kit/burstKitDendroCores";
import { NILOU_CHARACTER_ID } from "#src/services/kit/characters/nilouKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { levelCoefficientTables } from "#src/services/kit/levelCoefficientTables.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { noop } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
const NILOU_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, NILOU_CHARACTER_ID);
const createCore = (reactionType: TransformativeReactionType, characterId = TRAVELER_CHARACTER_ID): KitDendroCore => ({
  characterId,
  coreKind: DendroCoreKind.Bloom,
  kind: KitEffectKind.DendroCore,
  position: { x: 0, z: 0 },
  reactionType,
  secondsRemaining: 0,
});

const getDamage = ({ health, maxHealth }: Enemy): number => maxHealth - health;

describe(burstKitDendroCores, () => {
  const LEVEL = 90;
  const BENCHED_CHARACTER_ID = TRAVELER_CHARACTER_ID + 1;
  const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT, { level: LEVEL });
  const dendroResistance = getEnemyKind(enemyTables.enemyKindMap, ENEMY_CAMP_MEMBER.enemyKindId).elementResistances[
    Element.Dendro
  ];

  const createContext = (
    enemies: Enemy[],
    party = createParty([TRAVELER_CHARACTER_ID]),
    members: Combatant[] = [],
  ): KitContext =>
    createKitTestContext(combatant, {
      characterIdCombatantMap: new Map([
        [BENCHED_CHARACTER_ID, { ...combatant, characterId: BENCHED_CHARACTER_ID }],
        [TRAVELER_CHARACTER_ID, combatant],
        ...members.map((member): [number, Combatant] => [member.characterId, member]),
      ]),
      enemyMap: new Map(enemies.map((enemy, index) => [String(index), enemy])),
      enemyTables,
      party,
    });

  test("bursts a Bloom's core on every enemy within 5 metres of its edge, and none past them", () => {
    expect.hasAssertions();

    const near = createSturdyEnemy(enemyTables, 5.4);
    const far = createSturdyEnemy(enemyTables, 5.5);

    burstKitDendroCores([createCore(TransformativeReactionType.Bloom)], createContext([near, far]));

    expect(getDamage(near)).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        dendroResistance,
        levelCoefficientTables.characterLevelMultiplierMap,
      ),
    );
    expect(far.health).toBe(STURDY_HEALTH);
  });

  test("bursts a Bountiful Core on every enemy within 6.5 metres of its edge, and none past them", () => {
    expect.hasAssertions();

    // The farther reached enemy is listed first, so a reach that stops at its first enemy misses the nearer one
    const near = createSturdyEnemy(enemyTables, 6.8);
    const inner = createSturdyEnemy(enemyTables, 6);
    const far = createSturdyEnemy(enemyTables, 7);

    burstKitDendroCores(
      [{ ...createCore(TransformativeReactionType.Bloom), coreKind: DendroCoreKind.Bountiful }],
      createContext([near, inner, far]),
    );

    expect(getDamage(near)).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        dendroResistance,
        levelCoefficientTables.characterLevelMultiplierMap,
      ),
    );
    expect(getDamage(inner)).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        dendroResistance,
        levelCoefficientTables.characterLevelMultiplierMap,
      ),
    );
    expect(far.health).toBe(STURDY_HEALTH);
  });

  test("raises a Bountiful Core's damage by Nilou's Ascension 4 bonus, and leaves a Bloom's as it is", () => {
    expect.hasAssertions();

    const nilou: Combatant = {
      ascension: 4,
      attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 40_000 }]),
      characterId: NILOU_CHARACTER_ID,
      constellationCount: 0,
      elementalResonances: [],
      kit: NILOU_KIT,
      level: LEVEL,
    };
    const party = createParty([TRAVELER_CHARACTER_ID, NILOU_CHARACTER_ID]);
    // Nilou's bonus, 9% for each 1,000 of Max HP above 30,000, as gcsim's asc.go gives it
    const ascension4Bonus = ((40_000 - 30_000) / 1000) * 0.09;
    const bountifulEnemy = createSturdyEnemy(enemyTables, 1);
    const bloomEnemy = createSturdyEnemy(enemyTables, 1);

    burstKitDendroCores(
      [{ ...createCore(TransformativeReactionType.Bloom), coreKind: DendroCoreKind.Bountiful }],
      createContext([bountifulEnemy], party, [nilou]),
    );
    burstKitDendroCores([createCore(TransformativeReactionType.Bloom)], createContext([bloomEnemy], party, [nilou]));

    expect(getDamage(bountifulEnemy)).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        dendroResistance,
        levelCoefficientTables.characterLevelMultiplierMap,
        ascension4Bonus,
      ),
    );
    expect(getDamage(bloomEnemy)).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        dendroResistance,
        levelCoefficientTables.characterLevelMultiplierMap,
      ),
    );
  });

  test.each<[string, number, (party: Party) => void]>([
    [
      "is down",
      TRAVELER_CHARACTER_ID,
      (party) => {
        getPartyMember(party, TRAVELER_CHARACTER_ID).healthShare = 0;
      },
    ],
    ["stands out of the deployed team", BENCHED_CHARACTER_ID, noop],
  ])("bursts a Bloom's core on nothing while its character %s", (_description, characterId, changeParty) => {
    expect.hasAssertions();

    const enemy = createSturdyEnemy(enemyTables, 1);
    const party = createParty([TRAVELER_CHARACTER_ID]);
    changeParty(party);

    burstKitDendroCores([createCore(TransformativeReactionType.Bloom, characterId)], createContext([enemy], party));

    expect(enemy.health).toBe(STURDY_HEALTH);
  });

  test("lands a Hyperbloom on the enemy nearest its core within 15 metres and each enemy within a metre of it", () => {
    expect.hasAssertions();

    const nearest = createSturdyEnemy(enemyTables, 10);
    const beside = createSturdyEnemy(enemyTables, 11);
    const apart = createSturdyEnemy(enemyTables, 13);
    const hyperbloomDamage = getTransformativeDamage(
      TransformativeReactionType.Hyperbloom,
      LEVEL,
      0,
      dendroResistance,
      levelCoefficientTables.characterLevelMultiplierMap,
    );

    burstKitDendroCores([createCore(TransformativeReactionType.Hyperbloom)], createContext([apart, beside, nearest]));

    expect(getDamage(nearest)).toBeCloseTo(hyperbloomDamage);
    expect(getDamage(beside)).toBeCloseTo(hyperbloomDamage);
    expect(apart.health).toBe(STURDY_HEALTH);
  });

  test.each([DendroCoreKind.Bloom, DendroCoreKind.Bountiful])(
    "hands a %s Core's kind on the reaction its burst is read against",
    (coreKind) => {
      expect.hasAssertions();

      const getPartyReactionBonus = vi.fn<NonNullable<Kit["getPartyReactionBonus"]>>(() => ({}));
      const traveler: Combatant = { ...combatant, kit: { ...TRAVELER_KIT, getPartyReactionBonus } };
      const context = createKitTestContext(traveler, {
        characterIdCombatantMap: new Map([[TRAVELER_CHARACTER_ID, traveler]]),
        enemyMap: new Map([["0", createSturdyEnemy(enemyTables, 1)]]),
        enemyTables,
        party: createParty([TRAVELER_CHARACTER_ID]),
      });

      burstKitDendroCores([{ ...createCore(TransformativeReactionType.Bloom), coreKind }], context);

      expect(
        getPartyReactionBonus.mock.calls.map(([member, reaction, readContext]) => ({
          characterId: member.characterId,
          coreKind: reaction.coreKind,
          isBurstContext: readContext === context,
          reactionType: reaction.reactionType,
        })),
      ).toStrictEqual([
        {
          characterId: TRAVELER_CHARACTER_ID,
          coreKind,
          isBurstContext: true,
          reactionType: TransformativeReactionType.Bloom,
        },
      ]);
    },
  );
});
