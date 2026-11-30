import type { Combatant } from "#src/models/kit/Combatant";

import { AttackTag } from "#src/models/combat/AttackTag";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { createBoltOfPerceptionPassiveModule } from "#src/services/weapon/passives/createBoltOfPerceptionPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createBoltOfPerceptionPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Echo with synthetic params: a 50% chance, the bounce count (not modelled here), its multiplier and its cooldown
  const boltOfPerceptionPassiveModule = createBoltOfPerceptionPassiveModule([0.5, 2, 1.5, 3]);

  test("a normal attack the wielder lands queues one bolt on the enemy it struck at the rank's multiplier", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    boltOfPerceptionPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(
      context.strikes.map(({ hit, target }) => ({ talentMultiplier: hit.talentMultiplier, target })),
    ).toStrictEqual([{ talentMultiplier: 1.5, target: enemy }]);
  });

  test("a second attack inside the rank's cooldown queues no second bolt", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    boltOfPerceptionPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );
    boltOfPerceptionPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(1);
  });
});
