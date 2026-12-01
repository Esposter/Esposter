import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { SMALL_AOE_AREA } from "#src/services/weapon/passives/constants";
import { createSkyRippingDragonSpinePassiveModule } from "#src/services/weapon/passives/createSkyRippingDragonSpinePassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createSkyRippingDragonSpinePassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant([{ attribute: Attribute.BaseAttack, value: 1000 }]);
  // Synthetic params, not the weapon's row: a vacuum blade of half of ATK for each of three Normal or Charged Attack
  // Hits after a burst, for two seconds
  const skyRippingDragonSpinePassiveModule = createSkyRippingDragonSpinePassiveModule([0.1, 0.5, 2, 3]);
  const BURST_USED = { characterId: TRAVELER_CHARACTER_ID, energyCost: 40, kind: KitEventKind.BurstUsed };

  test("a normal attack hit after a burst queues a vacuum blade at the rank's multiplier of ATK", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(BURST_USED, context, wielder);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(context.strikes).toStrictEqual([
      {
        body: context.body,
        combatant: wielder,
        hit: { hitArea: SMALL_AOE_AREA, hitmarkSeconds: 0, poiseDamage: 0, talentMultiplier: 0.5 },
      },
    ]);
  });

  test("a hit before a burst, or an elemental skill's hit after one, queues no blade", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );
    skyRippingDragonSpinePassiveModule.onKitEvent?.(BURST_USED, context, wielder);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(0);
  });

  test("the blades stop at the rank's count of three", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(BURST_USED, context, wielder);
    for (let hitIndex = 0; hitIndex < 4; hitIndex++)
      skyRippingDragonSpinePassiveModule.onKitEvent?.(
        createWeaponDamageTaken(wielder, AttackTag.ChargedAttack, enemy),
        context,
        wielder,
      );

    expect(context.strikes).toHaveLength(3);
  });

  test("the blades stop once the rank's two seconds run out", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(BURST_USED, context, wielder);
    stepKitSeconds(context, 3);
    skyRippingDragonSpinePassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(context.strikes).toStrictEqual([]);
  });
});
