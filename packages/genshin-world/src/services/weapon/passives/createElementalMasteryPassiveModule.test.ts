import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { ELEMENTAL_DAMAGE_BONUS_ATTRIBUTES } from "#src/services/weapon/passives/constants";
import { createElementalMasteryPassiveModule } from "#src/services/weapon/passives/createElementalMasteryPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

describe(createElementalMasteryPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Elemental Mastery with synthetic params: the elemental DMG percentage per stack and its seconds
  const elementalMasteryPassiveModule = createElementalMasteryPassiveModule([0.05, 3]);
  const createNormalAttackHit = () => createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy);

  test("a normal attack hit raises every elemental DMG bonus by the rank's percentage at one stack", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    elementalMasteryPassiveModule.onKitEvent?.(createNormalAttackHit(), context, wielder);

    expect(
      ELEMENTAL_DAMAGE_BONUS_ATTRIBUTES.map((attribute) => getBuff(kitEffectState, attribute)?.amount),
    ).toStrictEqual(ELEMENTAL_DAMAGE_BONUS_ATTRIBUTES.map(() => 0.05));
  });

  test("a third normal attack hit holds the stacks at two", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    elementalMasteryPassiveModule.onKitEvent?.(createNormalAttackHit(), context, wielder);
    elementalMasteryPassiveModule.onKitEvent?.(createNormalAttackHit(), context, wielder);
    elementalMasteryPassiveModule.onKitEvent?.(createNormalAttackHit(), context, wielder);

    expect(getBuff(kitEffectState, Attribute.PyroDamageBonus)?.amount).toBeCloseTo(0.1);
  });
});
