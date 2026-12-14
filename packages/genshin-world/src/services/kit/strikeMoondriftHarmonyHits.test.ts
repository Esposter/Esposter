import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitContext } from "#src/models/kit/KitContext";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { LunarReactionType } from "#src/models/combat/LunarReactionType";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { LUNAR_CONTRIBUTION_WEIGHTS } from "#src/services/combat/damage/constants";
import { getLunarDamage } from "#src/services/combat/damage/getLunarDamage";
import { getResistanceMultiplier } from "#src/services/combat/damage/getResistanceMultiplier";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER, STURDY_HEALTH } from "#src/services/enemy/constants.test";
import { createSturdyEnemy } from "#src/services/enemy/createSturdyEnemy.test";
import { getEnemyKind } from "#src/services/enemy/getEnemyKind";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { levelCoefficientTables } from "#src/services/kit/levelCoefficientTables.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { strikeMoondriftHarmonyHits } from "#src/services/kit/strikeMoondriftHarmonyHits";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(strikeMoondriftHarmonyHits, () => {
  const LEVEL = 90;
  const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT, { level: LEVEL });
  const kind = getEnemyKind(enemyTables.enemyKindMap, ENEMY_CAMP_MEMBER.enemyKindId);
  const createHitEnemy = (): Enemy => ({
    ...createSturdyEnemy(enemyTables),
    moondriftHarmonyHits: [
      { contributorIds: new Set([combatant.characterId]), ownerId: combatant.characterId, secondsRemaining: 0.3 },
    ],
  });
  const createContext = (enemy: Enemy): KitContext =>
    createKitTestContext(combatant, { enemyMap: new Map([["", enemy]]), enemyTables });

  test("lands a hit once its seconds run out, as Lunar-Crystallize's against Geo RES", () => {
    expect.hasAssertions();

    const enemy = createHitEnemy();
    const context = createContext(enemy);
    strikeMoondriftHarmonyHits(0.2, context);
    const healthBefore = enemy.health;
    strikeMoondriftHarmonyHits(0.2, context);

    expect(healthBefore).toBe(STURDY_HEALTH);
    expect(STURDY_HEALTH - enemy.health).toBeCloseTo(
      takeOne(LUNAR_CONTRIBUTION_WEIGHTS, 0) *
        getLunarDamage(
          LunarReactionType.LunarCrystallize,
          takeOne(levelCoefficientTables.characterLevelMultiplierMap, LEVEL),
          0,
          0,
          0,
        ) *
        getResistanceMultiplier(kind.elementResistances[Element.Geo]),
    );
    expect(enemy.moondriftHarmonyHits).toStrictEqual([]);
  });

  test("drops the hits on their way to an enemy no longer standing", () => {
    expect.hasAssertions();

    const enemy: Enemy = { ...createHitEnemy(), state: EnemyState.Dead };
    strikeMoondriftHarmonyHits(1, createContext(enemy));

    expect([enemy.health, enemy.moondriftHarmonyHits]).toStrictEqual([STURDY_HEALTH, []]);
  });

  test("lands a hit on the step its seconds run out, not one step late", () => {
    expect.hasAssertions();

    const enemy: Enemy = {
      ...createHitEnemy(),
      moondriftHarmonyHits: [
        { contributorIds: new Set([combatant.characterId]), ownerId: combatant.characterId, secondsRemaining: 5 },
      ],
    };
    const context = createContext(enemy);
    for (let step = 0; step < 300; step++) strikeMoondriftHarmonyHits(FIXED_STEP_SECONDS, context);

    expect(enemy.moondriftHarmonyHits).toStrictEqual([]);
  });
});
