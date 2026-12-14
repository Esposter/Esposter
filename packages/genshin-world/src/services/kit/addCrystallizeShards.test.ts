import type { Reaction } from "#src/models/combat/Reaction";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import {
  CRYSTALLIZE_EXCESS_SHARD_SECONDS,
  CRYSTALLIZE_SHARD_DROP_SECONDS,
  CRYSTALLIZE_SHARD_LIMIT,
  CRYSTALLIZE_SHARD_SECONDS,
} from "#src/services/combat/shield/constants";
import { getCrystallizeShieldHealth } from "#src/services/combat/shield/getCrystallizeShieldHealth";
import { ENEMY_CAPSULE_RADIUS, ENEMY_DROP_OFFSET } from "#src/services/enemy/constants";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { addCrystallizeShards } from "#src/services/kit/addCrystallizeShards";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitEnemy } from "#src/services/kit/createKitEnemy.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { levelCoefficientTables } from "#src/services/kit/levelCoefficientTables.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(addCrystallizeShards, () => {
  const LEVEL = 90;
  const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT, { level: LEVEL });
  const enemy = createKitEnemy(enemyTables, { x: 3, z: 4 });
  const hydroCrystallize: Reaction = { element: Element.Hydro, reactionType: ReactionType.Crystallize };

  test("drops a shard of a Crystallize's element half a metre out from the enemy's edge, holding its shield", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    addCrystallizeShards(
      kitEffectState,
      enemy,
      combatant,
      [{ element: Element.Hydro, reactionType: ReactionType.Swirl }, hydroCrystallize],
      () => 0.25,
      levelCoefficientTables.crystallizeShieldHealthMap,
    );

    expect(kitEffectState.effects).toStrictEqual([
      {
        characterId: TRAVELER_CHARACTER_ID,
        element: Element.Hydro,
        health: getCrystallizeShieldHealth(LEVEL, 0, levelCoefficientTables.crystallizeShieldHealthMap),
        kind: KitEffectKind.CrystallizeShard,
        position: { x: 3 + ENEMY_CAPSULE_RADIUS + ENEMY_DROP_OFFSET, z: expect.closeTo(4) },
        secondsRemaining: CRYSTALLIZE_SHARD_DROP_SECONDS + CRYSTALLIZE_SHARD_SECONDS,
      },
    ]);
  });

  test("leaves every shard past the newest three its last two seconds", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    for (let index = 0; index <= CRYSTALLIZE_SHARD_LIMIT; index += 1)
      addCrystallizeShards(
        kitEffectState,
        enemy,
        combatant,
        [hydroCrystallize],
        () => 0,
        levelCoefficientTables.crystallizeShieldHealthMap,
      );

    expect(kitEffectState.effects.map(({ secondsRemaining }) => secondsRemaining)).toStrictEqual([
      CRYSTALLIZE_EXCESS_SHARD_SECONDS,
      ...Array.from(
        { length: CRYSTALLIZE_SHARD_LIMIT },
        () => CRYSTALLIZE_SHARD_DROP_SECONDS + CRYSTALLIZE_SHARD_SECONDS,
      ),
    ]);
  });
});
