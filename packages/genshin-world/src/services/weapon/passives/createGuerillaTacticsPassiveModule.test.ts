import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { readBuffTuples } from "#src/services/kit/readBuffTuples.test";
import { createGuerillaTacticsPassiveModule } from "#src/services/weapon/passives/createGuerillaTacticsPassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createGuerillaTacticsPassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  // Guerilla Tactics with synthetic params: its percentage and its seconds
  const guerillaTacticsPassiveModule = createGuerillaTacticsPassiveModule([0.1, 12]);

  test("defeating an opponent raises the wielder's ATK and Movement SPD by the rank's percentage for its seconds", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    guerillaTacticsPassiveModule.onKitEvent?.(
      { enemy, kind: KitEventKind.EnemyDefeated, striker: wielder },
      context,
      wielder,
    );

    expect(readBuffTuples(kitEffectState.effects)).toStrictEqual([
      [Attribute.AttackPercent, 0.1, 12],
      [Attribute.MovementSpeed, 0.1, 12],
    ]);
  });

  test("a defeat with no striker raises nothing", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    guerillaTacticsPassiveModule.onKitEvent?.(
      { enemy, kind: KitEventKind.EnemyDefeated, striker: undefined },
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.AttackPercent)).toBeUndefined();
  });
});
