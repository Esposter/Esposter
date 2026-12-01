import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createInfusionBladePassiveModule } from "#src/services/weapon/passives/createInfusionBladePassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createInfusionBladePassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  // Infusion Blade with synthetic params, which reads its per-stack percentage from the first number
  const infusionBladePassiveModule = createInfusionBladePassiveModule([0.05]);

  test("a normal attack hit raises ATK and DEF by the rank's percentage at one stack", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    infusionBladePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.AttackPercent)?.amount).toBe(0.05);
    expect(getBuff(kitEffectState, Attribute.DefensePercent)?.amount).toBe(0.05);
  });

  test("a hit inside the rank's half-second cooldown adds no stack, and one after it stacks to two", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    infusionBladePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );
    stepKitSeconds(context, 0.45);
    infusionBladePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.AttackPercent)?.amount).toBe(0.05);

    stepKitSeconds(context, 0.1);
    infusionBladePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.AttackPercent)?.amount).toBe(0.1);
  });
});
