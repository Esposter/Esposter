import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createCrushPassiveModule } from "#src/services/weapon/passives/createCrushPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createCrushPassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  // Crush with synthetic params: a chance of an extra hit at the rank's multiplier, once every fifteen seconds
  const crushPassiveModule = createCrushPassiveModule([0.25, 1.5]);

  test("a normal attack within the rank's chance queues one extra hit at the rank's multiplier", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    crushPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy), context, wielder);

    expect(context.strikes.map(({ hit }) => hit.talentMultiplier)).toStrictEqual([1.5]);
  });

  test("a roll above the rank's chance queues no extra hit", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder, { random: () => 0.9 });
    crushPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy), context, wielder);

    expect(context.strikes).toHaveLength(0);
  });

  test("a second proc waits out the rank's fifteen seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    crushPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, AttackTag.ChargedAttack, enemy), context, wielder);
    crushPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, AttackTag.ChargedAttack, enemy), context, wielder);

    expect(context.strikes).toHaveLength(1);

    // A step clears the strikes queued before it, so each count below is the hits queued since the last step
    stepKitSeconds(context, 14);
    crushPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, AttackTag.ChargedAttack, enemy), context, wielder);

    expect(context.strikes).toHaveLength(0);

    stepKitSeconds(context, 1.1);
    crushPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, AttackTag.ChargedAttack, enemy), context, wielder);

    expect(context.strikes).toHaveLength(1);
  });
});
